import React, { useCallback, useEffect, useRef, useState } from 'react';
import Editor from "@monaco-editor/react";
import { loader } from "@monaco-editor/react";
import * as monaco from "monaco-editor";
import editorWorker from "monaco-editor/esm/vs/editor/editor.worker?worker";
import jsonWorker from "monaco-editor/esm/vs/language/json/json.worker?worker";
import cssWorker from "monaco-editor/esm/vs/language/css/css.worker?worker";
import htmlWorker from "monaco-editor/esm/vs/language/html/html.worker?worker";
import tsWorker from "monaco-editor/esm/vs/language/typescript/ts.worker?worker";
import { useAtom, useAtomValue } from 'jotai';
import { jsPython } from 'jspython-interpreter';
import { save } from '@tauri-apps/plugin-dialog';
import { writeTextFile } from '@tauri-apps/plugin-fs';
import { send } from '@kuyoonjo/tauri-plugin-tcp';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CheckIcon from '@mui/icons-material/Check';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import StopIcon from '@mui/icons-material/Stop';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import SaveIcon from '@mui/icons-material/Save';
import DeleteIcon from '@mui/icons-material/Delete';
import { dataConnectedAtom, robotMessageAtom } from '../state/message';
import { codeAtom, isOperatingAtom } from '../state/ui';

self.MonacoEnvironment = {
  getWorker(_, label) {
    if (label === 'json')                              return new jsonWorker();
    if (['css','scss','less'].includes(label))         return new cssWorker();
    if (['html','handlebars','razor'].includes(label)) return new htmlWorker();
    if (['typescript','javascript'].includes(label))   return new tsWorker();
    return new editorWorker();
  },
};
loader.config({ monaco });

const iconBtnStyle = (active = false, danger = false): React.CSSProperties => ({
  width: 28, height: 28, borderRadius: 6,
  border: '1px solid #e0e0e0',
  backgroundColor: active ? (danger ? '#ffebee' : '#e8f5e9') : '#fafafa',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  cursor: 'pointer', transition: 'all 0.15s',
  color: active ? (danger ? '#e53935' : '#43a047') : '#757575',
});

// ✅ 흰 배경에 맞는 색상
const outputColor = (type: 'info' | 'error' | 'system') =>
  type === 'error'  ? '#c62828'  // 진한 빨강
: type === 'system' ? '#1976d2'  // 진한 파랑
:                     '#2e7d32'; // 진한 초록

const ProgramTab: React.FC = () => {
  const interpreter  = useRef(jsPython());
  const editorRef    = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const outputEndRef = useRef<HTMLDivElement>(null);
  const [output, setOutput] = useState<{ text: string; type: 'info' | 'error' | 'system' }[]>([]);
  const [copied, setCopied] = useState(false);

  const [code, setCode]               = useAtom(codeAtom);
  const [isOperating, setIsOperating] = useAtom(isOperatingAtom);
  const dataConnected                 = useAtomValue(dataConnectedAtom);
  const robotMessage                  = useAtomValue(robotMessageAtom);

  const dataConnectedRef = useRef(dataConnected);
  const robotMessageRef  = useRef(robotMessage);
  const isOperatingRef   = useRef(isOperating);

  useEffect(() => { dataConnectedRef.current = dataConnected; if (!dataConnected) setIsOperating(false); }, [dataConnected]);
  useEffect(() => { robotMessageRef.current  = robotMessage;  }, [robotMessage]);
  useEffect(() => { isOperatingRef.current   = isOperating;   }, [isOperating]);
  useEffect(() => { outputEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [output]);

  const log = (text: string, type: 'info' | 'error' | 'system' = 'info') =>
    setOutput(prev => [...prev, { text, type }]);

  const reorderAndRemovePatterns = useCallback((command: string): string => {
    if (!/^\s*(movej|movel|movec|movep|mmovel)\(/.test(command)) return command;
    const isMoveJ = /movej/.test(command);
    const isMoveL = /movel/.test(command);
    const isMoveP = /movep/.test(command);
    const isMoveC = /movec/.test(command);

    if (isMoveC) {
      return command.replace(/(movec)\(([^)]+)\)/g, (_: string, func: string, params: string) => {
        params = params.replaceAll(' ', '');
        const m = params.match(/\[([^\]]*)\],\s*\[([^\]]*)\]/);
        const pose1 = m ? m[1] : ''; const pose2 = m ? m[2] : '';
        const a    = params.match(/a=([\d.]+)/)?.[1]    ?? '1.2';
        const v    = params.match(/v=([\d.]+)/)?.[1]    ?? '0.25';
        const r    = params.match(/r=([\d.]+)/)?.[1]    ?? '0';
        const mode = params.match(/mode=([\d.]+)/)?.[1] ?? '0';
        return `${func}([${pose1}],[${pose2}],${[a,v,r,mode].join(',')})`;
      });
    }
    return command.replace(/(movej|movel|movep|mmovel)\(([^)]+)\)/g, (_: string, func: string, params: string) => {
      params = params.replaceAll(' ', '');
      const firstArg = params.match(/^(\[[^\]]*\]|[^,\s]+)/)?.[1] ?? '';
      const rest = params.slice(firstArg.length);
      const a = rest.match(/a=([\d.]+)/)?.[1] ?? (isMoveJ ? '1.4' : isMoveL || isMoveP ? '1.2' : '1');
      const v = rest.match(/v=([\d.]+)/)?.[1] ?? (isMoveJ ? '1.05' : isMoveL || isMoveP ? '0.25' : '1');
      const t = rest.match(/t=([\d.]+)/)?.[1] ?? '0';
      const r = rest.match(/r=([\d.]+)/)?.[1] ?? '0';
      return `${func}(${firstArg},${[a,v,t,r].join(',')})`;
    });
  }, []);

  useEffect(() => {
    interpreter.current.assignGlobalContext({
      movel: async (pose: number[], a=1.2, v=0.25, t=0, r=0) => {
        if (!isOperatingRef.current) throw new Error('Operation stopped');
        const msg = `movel(p[${pose.join(',')}],a=${Math.max(a,0)},v=${Math.max(v,0)},t=${t},r=${r})\n`;
        log(`> ${msg.trim()}`, 'info');
        send('data', msg).catch(() => {});
        await new Promise(res => setTimeout(res, 100));
        while (robotMessageRef.current.programState === 2) {
          if (!isOperatingRef.current) { send('data','stopl(a=10,t=0.01)\n').catch(()=>{}); throw new Error('stopped'); }
          await new Promise(res => setTimeout(res, 10));
        }
      },
      movej: async (q: number[], a=1.4, v=1.05, t=0, r=0) => {
        if (!isOperatingRef.current) throw new Error('Operation stopped');
        const msg = `movej([${q.join(',')}],a=${Math.max(a,0)},v=${Math.max(v,0)},t=${t},r=${r})\n`;
        log(`> ${msg.trim()}`, 'info');
        send('data', msg).catch(() => {});
        await new Promise(res => setTimeout(res, 100));
        while (robotMessageRef.current.programState === 2) {
          if (!isOperatingRef.current) { send('data','stopj(a=10,t=0.01)\n').catch(()=>{}); throw new Error('stopped'); }
          await new Promise(res => setTimeout(res, 10));
        }
      },
      movep: async (pose: number[], a=1.2, v=0.25, _t=0, r=0) => {
        if (!isOperatingRef.current) throw new Error('Operation stopped');
        const msg = `movep(p[${pose.join(',')}],a=${a},v=${v},r=${r})\n`;
        log(`> ${msg.trim()}`, 'info');
        send('data', msg).catch(() => {});
      },
      sleep: (sec: number) => {
        if (!isOperatingRef.current) return;
        log(`> sleep(${sec})`, 'system');
        return new Promise(res => setTimeout(res, sec * 1000));
      },
    });
  }, []);

  const runCode = useCallback(async (lines: string[]) => {
    if (!editorRef.current) return;
    try {
      isOperatingRef.current = true;
      editorRef.current.updateOptions({ readOnly: true });
      log(`[${new Date().toLocaleTimeString()}] 실행 시작`, 'system');
      if (dataConnectedRef.current) {
        await interpreter.current.evaluate(lines.join('\n'));
      } else {
        log('로봇이 연결되어 있지 않습니다.', 'error');
      }
      log(`[${new Date().toLocaleTimeString()}] 실행 완료`, 'system');
    } catch (e: unknown) {
      log(`오류: ${e instanceof Error ? e.message : String(e)}`, 'error');
    } finally {
      setIsOperating(false);
      editorRef.current?.updateOptions({ readOnly: false });
    }
  }, []);

  useEffect(() => {
    if (!editorRef.current) return;
    if (isOperating) {
      const lines = editorRef.current.getValue()
        .replaceAll('p[', '[')
        .split('\n')
        .map(l => reorderAndRemovePatterns(l));
      runCode(lines);
    } else {
      editorRef.current.updateOptions({ readOnly: false });
    }
  }, [isOperating]);

  const handleLoad = () => {
    const input = document.createElement('input');
    input.type = 'file'; input.accept = '.txt,.py';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const content = ev.target?.result;
        if (typeof content === 'string') {
          setCode(content);
          editorRef.current?.setValue(content);
          log(`파일 로드: ${file.name}`, 'system');
        }
      };
      reader.readAsText(file, 'utf-8');
    };
    input.click();
  };

  const handleSave = async () => {
    if (!editorRef.current) return;
    const content = editorRef.current.getValue();
    const path = await save({ defaultPath: 'script.py', filters: [{ name: 'Python', extensions: ['py','txt'] }] });
    if (path) { await writeTextFile(path, content); log(`저장 완료: ${path}`, 'system'); }
  };

  const handleCopy = () => {
    const content = editorRef.current?.getValue() ?? code;
    navigator.clipboard.writeText(content).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  const handleRunStop = () => setIsOperating(prev => !prev);
  const handleClear   = () => setOutput([]);

  return (
    <div style={{ flex:1, display:'flex', flexDirection:'column', padding:'16px', gap:12, overflow:'hidden', height:'100%', boxSizing:'border-box' }}>

      {/* 헤더 */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexShrink:0 }}>
        <span style={{ fontSize:20, fontWeight:600, color:'#212121' }}>Program</span>
        <div style={{ display:'flex', gap:4, alignItems:'center' }}>
          <div style={{
            fontSize:10, padding:'2px 6px', borderRadius:100,
            backgroundColor: dataConnected ? '#e8f5e9' : '#ffebee',
            color:           dataConnected ? '#43a047' : '#e53935',
            border: `1px solid ${dataConnected ? '#a5d6a7' : '#ef9a9a'}`,
          }}>
            {dataConnected ? 'Connected' : 'Disconnected'}
          </div>
          <button style={iconBtnStyle()} onClick={handleLoad} title="파일 열기">
            <FolderOpenIcon style={{ fontSize:15 }} />
          </button>
          <button style={iconBtnStyle()} onClick={handleSave} title="저장">
            <SaveIcon style={{ fontSize:15 }} />
          </button>
          <button style={iconBtnStyle(copied)} onClick={handleCopy} title="복사">
            {copied ? <CheckIcon style={{ fontSize:15 }} /> : <ContentCopyIcon style={{ fontSize:15 }} />}
          </button>
          <button style={iconBtnStyle(isOperating, isOperating)} onClick={handleRunStop} title={isOperating ? '중단' : '실행'}>
            {isOperating
              ? <StopIcon      style={{ fontSize:15, color:'#a00e0c' }} />
              : <PlayArrowIcon style={{ fontSize:15, color:'#1976d2' }} />}
          </button>
        </div>
      </div>

      {/* Monaco 에디터 */}
      <div style={{ flex:2, minHeight:0, border:'1.5px solid #e0e0e0', borderRadius:8, overflow:'hidden' }}>
        <Editor
          defaultLanguage="python"
          defaultValue={code}
          onChange={value => value !== undefined && setCode(value)}
          theme="vs"
          options={{
            fontSize: 12,
            fontFamily: '"Roboto Mono", monospace',
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            lineNumbers: 'on',
            renderLineHighlight: 'line',
            padding: { top: 8, bottom: 8 },
            lineNumbersMinChars: 3,   // ✅ 줄번호 최소 자릿수 (기본 5 → 2)
            lineDecorationsWidth: 0,  // ✅ 줄번호 오른쪽 여백 (기본 10 → 4)
          }}
          onMount={editor => {
            editor.addAction({
              id: 'run-to-this-line', label: 'Run To This Line',
              contextMenuGroupId: 'navigation',
              run: (ed) => {
                isOperatingRef.current = true;
                runCode(
                  ed.getValue().replaceAll('p[','[').split('\n')
                    .slice(0, ed.getPosition()?.lineNumber)
                    .map(l => reorderAndRemovePatterns(l))
                );
              },
            });
            editor.addAction({
              id: 'run-this-line', label: 'Run This Line',
              contextMenuGroupId: 'navigation',
              run: (ed) => {
                const pos = ed.getPosition(); if (!pos) return;
                isOperatingRef.current = true;
                runCode([reorderAndRemovePatterns(
                  ed.getValue().replaceAll('p[','[').split('\n')[pos.lineNumber - 1]
                )]);
              },
            });
            editorRef.current = editor;
          }}
        />
      </div>

      {/* 출력 콘솔 */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', minHeight:0 }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:4, flexShrink:0 }}>
          <span style={{ fontSize:11, color:'#9e9e9e' }}>Output</span>
          <button style={iconBtnStyle()} onClick={handleClear} title="출력 지우기">
            <DeleteIcon style={{ fontSize:15 }} />
          </button>
        </div>
        <div style={{
          flex:1, border:'1.5px solid #e0e0e0', borderRadius:8,
          padding:'10px 12px', backgroundColor:'#ffffff',
          overflowY:'auto', fontFamily:'"Roboto Mono", monospace',
          fontSize:11, lineHeight:1.8, minHeight:60,
        }}>
          {output.length === 0
            ? <span style={{ color:'#313131' }}>실행 결과가 여기에 표시됩니다.</span>
            : output.map((line, i) => (
                <div key={i} style={{ color: outputColor(line.type) }}>{line.text}</div>
              ))
          }
          <div ref={outputEndRef} />
        </div>
      </div>
    </div>
  );
};

export default ProgramTab;