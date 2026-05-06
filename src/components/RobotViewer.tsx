import React, { useRef, useEffect } from 'react'
import * as THREE from 'three'
import styles from './RobotViewer.module.css'

// Joint angles matching the image (in degrees)
const JOINT_ANGLES = {
  base: -91.71,
  shoulder: -98.96,
  elbow: -126.22,
  wrist1: -46.29,
  wrist2: 91.39,
  wrist3: -1.78,
}

function deg(d: number) {
  return (d * Math.PI) / 180
}

const RobotViewer: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = mountRef.current
    if (!el) return

    const w = el.clientWidth
    const h = el.clientHeight

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(w, h)
    renderer.setPixelRatio(window.devicePixelRatio)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    el.appendChild(renderer.domElement)

    // Scene
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0xffffff)

    // Camera
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.01, 100)
    camera.position.set(0.55, 0.7, 0.55)
    camera.lookAt(0, 0.15, 0)

    // Lights
    const ambient = new THREE.AmbientLight(0xffffff, 0.7)
    scene.add(ambient)

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.0)
    dirLight.position.set(2, 4, 2)
    dirLight.castShadow = true
    scene.add(dirLight)

    const fillLight = new THREE.DirectionalLight(0xd0d8ff, 0.4)
    fillLight.position.set(-2, 1, -2)
    scene.add(fillLight)

    // ── Floor grid (concentric circles like the image) ──
    const gridGroup = new THREE.Group()
    const radii = [0.08, 0.16, 0.24, 0.32, 0.40, 0.48]
    const lineMat = new THREE.LineBasicMaterial({ color: 0xb0bec5, transparent: true, opacity: 0.6 })
    radii.forEach((r) => {
      const pts: THREE.Vector3[] = []
      for (let i = 0; i <= 128; i++) {
        const a = (i / 128) * Math.PI * 2
        pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r))
      }
      const geo = new THREE.BufferGeometry().setFromPoints(pts)
      gridGroup.add(new THREE.Line(geo, lineMat))
    })
    // Radial lines
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2
      const pts = [
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(Math.cos(a) * 0.48, 0, Math.sin(a) * 0.48),
      ]
      const geo = new THREE.BufferGeometry().setFromPoints(pts)
      gridGroup.add(new THREE.Line(geo, lineMat))
    }
    // Disk fill
    const diskGeo = new THREE.CircleGeometry(0.48, 64)
    const diskMat = new THREE.MeshBasicMaterial({ color: 0xdce8f0, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
    const disk = new THREE.Mesh(diskGeo, diskMat)
    disk.rotation.x = -Math.PI / 2
    gridGroup.add(disk)
    scene.add(gridGroup)

    // ── Material palette ──
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x2e3d52, roughness: 0.4, metalness: 0.6 })
    const midMat  = new THREE.MeshStandardMaterial({ color: 0x425572, roughness: 0.35, metalness: 0.55 })
    const jointMat = new THREE.MeshStandardMaterial({ color: 0x3c5070, roughness: 0.3, metalness: 0.7 })
    const endMat  = new THREE.MeshStandardMaterial({ color: 0x7ba7d0, roughness: 0.25, metalness: 0.5 })

    // Helper: create a link (cylinder)
    function makeLink(length: number, radius: number, mat: THREE.Material): THREE.Mesh {
      const geo = new THREE.CylinderGeometry(radius, radius * 1.05, length, 20)
      geo.translate(0, length / 2, 0)
      const mesh = new THREE.Mesh(geo, mat)
      mesh.castShadow = true
      return mesh
    }

    // Helper: create a joint disc
    function makeJoint(radius: number, depth: number, mat: THREE.Material): THREE.Mesh {
      const geo = new THREE.CylinderGeometry(radius, radius, depth, 28)
      const mesh = new THREE.Mesh(geo, mat)
      mesh.castShadow = true
      return mesh
    }

    // ── Build robot arm ──
    // Segment lengths (approximate UR10e proportions, scaled for viewport)
    const R_BASE    = 0.045
    const R_SHOULDER = 0.038
    const L_UPPER   = 0.20
    const R_UPPER   = 0.026
    const L_FOREARM = 0.17
    const R_FOREARM = 0.022
    const L_WRIST   = 0.06
    const R_WRIST   = 0.020

    // Base column
    const baseGroup = new THREE.Group()
    const baseBody = makeLink(0.06, R_BASE, darkMat)
    baseGroup.add(baseBody)
    const baseDisk = makeJoint(R_BASE * 1.2, 0.014, jointMat)
    baseDisk.position.y = 0.06
    baseGroup.add(baseDisk)
    baseGroup.rotation.y = deg(JOINT_ANGLES.base)
    scene.add(baseGroup)

    // Shoulder joint
    const shoulderPivot = new THREE.Group()
    shoulderPivot.position.y = 0.067
    const shoulderDisc = makeJoint(R_SHOULDER * 1.3, 0.04, jointMat)
    shoulderDisc.rotation.z = Math.PI / 2
    shoulderPivot.add(shoulderDisc)
    baseGroup.add(shoulderPivot)
    shoulderPivot.rotation.z = deg(JOINT_ANGLES.shoulder)

    // Upper arm
    const upperArm = makeLink(L_UPPER, R_UPPER, midMat)
    upperArm.rotation.x = 0
    shoulderPivot.add(upperArm)

    const upperArmTop = new THREE.Group()
    upperArmTop.position.y = L_UPPER
    shoulderPivot.add(upperArmTop)

    // Elbow joint
    const elbowDisc = makeJoint(R_SHOULDER * 1.2, 0.035, jointMat)
    elbowDisc.rotation.z = Math.PI / 2
    upperArmTop.add(elbowDisc)
    upperArmTop.rotation.z = deg(JOINT_ANGLES.elbow)

    // Forearm
    const forearm = makeLink(L_FOREARM, R_FOREARM, midMat)
    upperArmTop.add(forearm)

    const forearmTop = new THREE.Group()
    forearmTop.position.y = L_FOREARM
    upperArmTop.add(forearmTop)

    // Wrist 1
    const wrist1Disc = makeJoint(R_WRIST * 1.3, 0.03, jointMat)
    wrist1Disc.rotation.z = Math.PI / 2
    forearmTop.add(wrist1Disc)
    forearmTop.rotation.z = deg(JOINT_ANGLES.wrist1)

    // Lower wrist link
    const wristLink1 = makeLink(L_WRIST, R_WRIST, midMat)
    forearmTop.add(wristLink1)

    const wristTop1 = new THREE.Group()
    wristTop1.position.y = L_WRIST
    forearmTop.add(wristTop1)

    // Wrist 2
    const wrist2Disc = makeJoint(R_WRIST * 1.2, 0.025, jointMat)
    wristTop1.add(wrist2Disc)
    wristTop1.rotation.z = deg(JOINT_ANGLES.wrist2)

    const wristLink2 = makeLink(L_WRIST * 0.8, R_WRIST * 0.9, midMat)
    wristTop1.add(wristLink2)

    const wristTop2 = new THREE.Group()
    wristTop2.position.y = L_WRIST * 0.8
    wristTop1.add(wristTop2)

    // Wrist 3 / end effector
    const wrist3Disc = makeJoint(R_WRIST * 1.1, 0.022, endMat)
    wristTop2.add(wrist3Disc)

    // Tool flange (end effector cap)
    const flangeGeo = new THREE.CylinderGeometry(R_WRIST * 1.05, R_WRIST * 1.05, 0.018, 20)
    flangeGeo.translate(0, 0.016, 0)
    const flangeMesh = new THREE.Mesh(flangeGeo, endMat)
    wristTop2.add(flangeMesh)

    // ── Coordinate arrows at robot base ──
    const arrowLen = 0.12
    const arrowHeadLen = 0.028

    const makeArrow = (dir: THREE.Vector3, color: number) => {
      const arrow = new THREE.ArrowHelper(dir.normalize(), new THREE.Vector3(0, 0.002, 0), arrowLen, color, arrowHeadLen, 0.018)
      return arrow
    }

    scene.add(makeArrow(new THREE.Vector3(1, 0, 0), 0xe53935))  // X red
    scene.add(makeArrow(new THREE.Vector3(0, 1, 0), 0x2e7d32))  // Y green
    scene.add(makeArrow(new THREE.Vector3(0, 0, 1), 0x1565c0))  // Z blue (towards camera)

    // ── Animation loop ──
    let animId: number
    const animate = () => {
      animId = requestAnimationFrame(animate)
      renderer.render(scene, camera)
    }
    animate()

    // ── Resize handler ──
    const onResize = () => {
      const nw = el.clientWidth
      const nh = el.clientHeight
      camera.aspect = nw / nh
      camera.updateProjectionMatrix()
      renderer.setSize(nw, nh)
    }
    const ro = new ResizeObserver(onResize)
    ro.observe(el)

    return () => {
      cancelAnimationFrame(animId)
      ro.disconnect()
      renderer.dispose()
      if (el.contains(renderer.domElement)) el.removeChild(renderer.domElement)
    }
  }, [])

  return (
    <div className={styles.wrapper}>
      <div ref={mountRef} className={styles.canvas} />
    </div>
  )
}

export default RobotViewer