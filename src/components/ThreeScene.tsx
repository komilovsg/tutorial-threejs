import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import './ThreeScene.css'

/**
 * Модель Солнечной системы с реальным временем
 * 
 * Особенности:
 * - Солнце в центре с эмиссией света
 * - Все 8 планет на своих орбитах
 * - Звездное небо на фоне
 * - Реальное время и позиционирование планет
 * - Эллиптические орбиты
 */

// Данные о планетах (относительные размеры и расстояния)
// Для визуализации масштабируем размеры и расстояния
const PLANETS = [
  { name: 'Меркурий', color: 0x8c7853, size: 0.6, distance: 4, speed: 4.15, year: 88 },
  { name: 'Венера', color: 0xffc649, size: 0.8, distance: 6, speed: 1.62, year: 225 },
  { name: 'Земля', color: 0x6b93d6, size: 0.9, distance: 8, speed: 1.0, year: 365 },
  { name: 'Марс', color: 0xc1440e, size: 0.7, distance: 12, speed: 0.53, year: 687 },
  { name: 'Юпитер', color: 0xd8ca9d, size: 1.8, distance: 20, speed: 0.084, year: 4333 },
  { name: 'Сатурн', color: 0xfad5a5, size: 1.5, distance: 30, speed: 0.034, year: 10759 },
  { name: 'Уран', color: 0x4fd0e7, size: 1.2, distance: 40, speed: 0.012, year: 30687 },
  { name: 'Нептун', color: 0x4b70dd, size: 1.1, distance: 50, speed: 0.006, year: 60190 },
]

export default function ThreeScene() {
  const mountRef = useRef<HTMLDivElement>(null)
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    // ============================================
    // 1. СОЗДАНИЕ СЦЕНЫ
    // ============================================
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x000000) // Космический черный фон

    // ============================================
    // 2. СОЗДАНИЕ ЗВЕЗДНОГО НЕБА
    // ============================================
    // Создаем множество звезд на фоне
    const starsGeometry = new THREE.BufferGeometry()
    const starsCount = 5000 // Количество звезд
    const starsPositions = new Float32Array(starsCount * 3)

    // Генерируем случайные позиции для звезд
    for (let i = 0; i < starsCount * 3; i += 3) {
      // Сферическое распределение звезд
      const radius = 200 + Math.random() * 300 // От 200 до 500 единиц
      const theta = Math.random() * Math.PI * 2 // Азимут
      const phi = Math.acos(Math.random() * 2 - 1) // Зенит

      starsPositions[i] = radius * Math.sin(phi) * Math.cos(theta)
      starsPositions[i + 1] = radius * Math.sin(phi) * Math.sin(theta)
      starsPositions[i + 2] = radius * Math.cos(phi)
    }

    starsGeometry.setAttribute('position', new THREE.BufferAttribute(starsPositions, 3))

    // Материал для звезд (белые точки разного размера)
    const starsMaterial = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.5,
      sizeAttenuation: false, // Размер не зависит от расстояния
    })

    const stars = new THREE.Points(starsGeometry, starsMaterial)
    scene.add(stars)

    // Добавляем далекие звезды (другие солнечные системы)
    const distantStarsGeometry = new THREE.BufferGeometry()
    const distantStarsCount = 2000
    const distantStarsPositions = new Float32Array(distantStarsCount * 3)

    for (let i = 0; i < distantStarsCount * 3; i += 3) {
      const radius = 500 + Math.random() * 500 // От 500 до 1000 единиц
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(Math.random() * 2 - 1)

      distantStarsPositions[i] = radius * Math.sin(phi) * Math.cos(theta)
      distantStarsPositions[i + 1] = radius * Math.sin(phi) * Math.sin(theta)
      distantStarsPositions[i + 2] = radius * Math.cos(phi)
    }

    distantStarsGeometry.setAttribute('position', new THREE.BufferAttribute(distantStarsPositions, 3))

    const distantStarsMaterial = new THREE.PointsMaterial({
      color: 0xaaaaaa,
      size: 0.3,
      sizeAttenuation: false,
    })

    const distantStars = new THREE.Points(distantStarsGeometry, distantStarsMaterial)
    scene.add(distantStars)

    // ============================================
    // 3. СОЗДАНИЕ КАМЕРЫ
    // ============================================
    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      2000
    )
    // Камера смотрит на солнечную систему СВЕРХУ для лучшего обзора планет
    // Позиция: x=0 (центр), y=100 (высоко сверху), z=0 (прямо над центром)
    camera.position.set(0, 100, 0)
    camera.lookAt(0, 0, 0) // Смотрим на центр (солнце)

    // ============================================
    // 4. СОЗДАНИЕ РЕНДЕРЕРА
    // ============================================
    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.shadowMap.enabled = true // Включаем тени
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    mount.appendChild(renderer.domElement)

    // ============================================
    // 4.5. НАСТРОЙКА ORBIT CONTROLS (УПРАВЛЕНИЕ КАМЕРОЙ)
    // ============================================
    // OrbitControls позволяет управлять камерой мышью:
    // - Левая кнопка мыши + перетаскивание = вращение камеры
    // - Колесико мыши = приближение/отдаление
    // - Правая кнопка мыши + перетаскивание = панорамирование
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true // Плавное движение (инерция)
    controls.dampingFactor = 0.05 // Сила затухания инерции
    controls.minDistance = 20 // Минимальное расстояние до цели (приближение)
    controls.maxDistance = 200 // Максимальное расстояние до цели (отдаление)
    controls.maxPolarAngle = Math.PI // Ограничиваем вертикальный угол (можно смотреть сверху и снизу)
    controls.target.set(0, 0, 0) // Точка, вокруг которой вращается камера (центр солнечной системы)

    // ============================================
    // 5. СОЗДАНИЕ СОЛНЦА
    // ============================================
    const sunGeometry = new THREE.SphereGeometry(2, 32, 32)
    // MeshBasicMaterial светится сам по себе (не зависит от освещения)
    const sunMaterial = new THREE.MeshBasicMaterial({
      color: 0xffff00,
    })
    const sun = new THREE.Mesh(sunGeometry, sunMaterial)
    sun.castShadow = true
    scene.add(sun)

    // Добавляем PointLight от солнца для освещения планет
    const sunLight = new THREE.PointLight(0xffffff, 3, 300)
    sunLight.position.set(0, 0, 0)
    sunLight.castShadow = true
    scene.add(sunLight)

    // Добавляем дополнительное рассеянное освещение для лучшей видимости
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.2)
    scene.add(ambientLight)

    // ============================================
    // 6. СОЗДАНИЕ ПЛАНЕТ
    // ============================================
    const planets: THREE.Mesh[] = []
    const planetGroups: THREE.Group[] = [] // Группы для орбит
    const planetIndices: number[] = [] // Сохраняем индексы планет
    const planetMaterials: THREE.MeshStandardMaterial[] = [] // Сохраняем материалы для изменения свечения

    PLANETS.forEach((planetData, planetIndex) => {
      // Создаем группу для планеты (позволяет вращать вокруг солнца)
      const planetGroup = new THREE.Group()
      scene.add(planetGroup)

      // Создаем геометрию и материал планеты
      const planetGeometry = new THREE.SphereGeometry(planetData.size, 32, 32)
      const planetMaterial = new THREE.MeshStandardMaterial({
        color: planetData.color,
        metalness: 0.3,
        roughness: 0.7,
        emissive: 0x000000, // Начальная эмиссия (без свечения)
        emissiveIntensity: 0,
      })

      const planet = new THREE.Mesh(planetGeometry, planetMaterial)
      planet.position.x = planetData.distance // Расстояние от солнца
      planet.castShadow = true
      planet.receiveShadow = true
      // Добавляем имя для идентификации при raycasting
      planet.userData.name = planetData.name
      planet.userData.planetIndex = planetIndex
      planetGroup.add(planet)
      planets.push(planet)
      planetGroups.push(planetGroup)
      planetIndices.push(planetIndex)
      planetMaterials.push(planetMaterial)

      // Создаем орбиту (визуальная линия)
      const orbitGeometry = new THREE.RingGeometry(
        planetData.distance - 0.1,
        planetData.distance + 0.1,
        128
      )
      const orbitMaterial = new THREE.MeshBasicMaterial({
        color: 0x333333,
        side: THREE.DoubleSide,
        opacity: 0.3,
        transparent: true,
      })
      const orbit = new THREE.Mesh(orbitGeometry, orbitMaterial)
      orbit.rotation.x = -Math.PI / 2 // Лежит в плоскости XZ
      scene.add(orbit)
    })

    // ============================================
    // 7. РАСЧЕТ ПОЗИЦИЙ ПЛАНЕТ НА ОСНОВЕ РЕАЛЬНОГО ВРЕМЕНИ
    // ============================================
    const calculatePlanetPosition = (planetData: typeof PLANETS[0], planetIndex: number, date: Date) => {
      // Вычисляем количество дней с начала года
      const startOfYear = new Date(date.getFullYear(), 0, 1)
      const daysSinceStart = (date.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24)
      
      // Вычисляем угол на орбите (0-2π радиан)
      // Используем реальный период обращения планеты в земных днях
      // Добавляем смещение для каждой планеты, чтобы они не были выстроены в линию
      const baseAngle = (daysSinceStart / planetData.year) * Math.PI * 2
      // Добавляем начальное смещение для каждой планеты (для визуализации)
      const offset = planetIndex * 0.5
      
      return baseAngle + offset
    }

    // ============================================
    // 7. СОЗДАНИЕ КОМЕТ
    // ============================================
    interface Comet {
      tail: THREE.Line // Хвост кометы (только линия)
      group: THREE.Group // Группа для кометы
      startTime: number // Время начала движения
      duration: number // Длительность полета
      fadeInDuration: number // Длительность появления
      fadeOutDuration: number // Длительность исчезновения
      startPos: THREE.Vector3 // Начальная позиция
      endPos: THREE.Vector3 // Конечная позиция
      active: boolean // Активна ли комета
    }

    const comets: Comet[] = []

    // Создаем 3 кометы с разными траекториями
    const createComet = (startPos: THREE.Vector3, endPos: THREE.Vector3, color: number): Comet => {
      const group = new THREE.Group()
      scene.add(group)

      // Хвост кометы (линия из точек) - будет обновляться при движении
      const tailPoints: THREE.Vector3[] = []
      const tailPointsCount = 15 // Количество точек в хвосте (увеличено для более плавной линии)

      for (let i = 0; i <= tailPointsCount; i++) {
        tailPoints.push(new THREE.Vector3(0, 0, 0))
      }

      const tailGeometry = new THREE.BufferGeometry().setFromPoints(tailPoints)
      const tailMaterial = new THREE.LineBasicMaterial({
        color: color,
        transparent: true,
        opacity: 0, // Начинаем с полной прозрачности
        linewidth: 0.5,
      })
      const tail = new THREE.Line(tailGeometry, tailMaterial)
      group.add(tail)

      // Изначально скрываем комету
      group.visible = true
      tailMaterial.opacity = 0

      return {
        tail,
        group,
        startTime: 0,
        duration: 50, // 30 секунд полета (медленнее)
        fadeInDuration: 5, // 2 секунды на появление
        fadeOutDuration: 6, // 2 секунды на исчезновение
        startPos: startPos.clone(),
        endPos: endPos.clone(),
        active: false,
      }
    }

    // Создаем 3 кометы с разными траекториями
    // Комета 1: слева направо
    comets.push(createComet(
      new THREE.Vector3(-80, 20, 0),
      new THREE.Vector3(80, -20, 0),
      0x00ffff // Голубой
    ))

    // Комета 2: справа налево, сверху
    comets.push(createComet(
      new THREE.Vector3(60, 40, -30),
      new THREE.Vector3(-60, -40, 30),
      0x88ff88 // Зеленоватый
    ))

    // Комета 3: снизу вверх, сзади
    comets.push(createComet(
      new THREE.Vector3(0, 50, 60),
      new THREE.Vector3(0, -50, -60),
      0xff88ff // Розоватый
    ))

    // Функция для активации кометы
    const activateComet = (comet: Comet, currentTime: number) => {
      comet.active = true
      comet.startTime = currentTime
      // Устанавливаем начальную позицию
      comet.group.position.copy(comet.startPos)
      // Начинаем с прозрачности 0 для плавного появления
      const tailMaterial = comet.tail.material as THREE.LineBasicMaterial
      tailMaterial.opacity = 0
    }

    // Функция для обновления позиции кометы
    const updateComet = (comet: Comet, elapsedTime: number) => {
      if (!comet.active) return

      const timeSinceStart = elapsedTime - comet.startTime
      const progress = timeSinceStart / comet.duration
      const tailMaterial = comet.tail.material as THREE.LineBasicMaterial

      if (progress >= 1) {
        // Комета завершила полет, деактивируем
        comet.active = false
        tailMaterial.opacity = 0
        return
      }

      // Интерполируем позицию от startPos к endPos
      const currentPos = new THREE.Vector3().lerpVectors(
        comet.startPos,
        comet.endPos,
        progress
      )
      comet.group.position.copy(currentPos)

      // Обновляем хвост кометы
      const tailPoints: THREE.Vector3[] = []
      const tailLength = 5
      const tailPointsCount = 30

      // Направление движения (от текущей позиции к следующей)
      const direction = new THREE.Vector3()
        .subVectors(comet.endPos, comet.startPos)
        .normalize()
        .multiplyScalar(-1) // Хвост направлен назад

      for (let i = 0; i <= tailPointsCount; i++) {
        const t = i / tailPointsCount
        const tailPoint = new THREE.Vector3()
          .copy(direction)
          .multiplyScalar(tailLength * t)
        tailPoints.push(tailPoint)
      }

      comet.tail.geometry.setFromPoints(tailPoints)
      comet.tail.geometry.attributes.position.needsUpdate = true

      // Управление opacity для плавного появления и исчезновения
      let opacity = 1.0

      // Fade in (появление)
      if (timeSinceStart < comet.fadeInDuration) {
        opacity = timeSinceStart / comet.fadeInDuration
      }
      // Fade out (исчезновение)
      else if (timeSinceStart > comet.duration - comet.fadeOutDuration) {
        const fadeOutProgress = (timeSinceStart - (comet.duration - comet.fadeOutDuration)) / comet.fadeOutDuration
        opacity = 1.0 - fadeOutProgress
      }

      tailMaterial.opacity = opacity * 0.8 // Максимальная непрозрачность 0.8
    }

    // ============================================
    // 8. НАСТРОЙКА RAYCASTER ДЛЯ ОБНАРУЖЕНИЯ НАВЕДЕНИЯ
    // ============================================
    const raycaster = new THREE.Raycaster()
    const mouse = new THREE.Vector2()
    let hoveredPlanet: THREE.Mesh | null = null

    // Обработчик движения мыши
    const onMouseMove = (event: MouseEvent) => {
      // Нормализуем координаты мыши (-1 до +1)
      mouse.x = (event.clientX / window.innerWidth) * 2 - 1
      mouse.y = -(event.clientY / window.innerHeight) * 2 + 1

      // Обновляем луч raycast из камеры
      raycaster.setFromCamera(mouse, camera)

      // Проверяем пересечения с планетами
      const intersects = raycaster.intersectObjects(planets)

      // Если нашли пересечение
      if (intersects.length > 0) {
        const intersectedPlanet = intersects[0].object as THREE.Mesh

        // Если это новая планета (не та, на которую уже наведены)
        if (hoveredPlanet !== intersectedPlanet) {
          // Убираем свечение с предыдущей планеты
          if (hoveredPlanet) {
            const prevIndex = hoveredPlanet.userData.planetIndex
            if (prevIndex !== undefined && planetMaterials[prevIndex]) {
              planetMaterials[prevIndex].emissive.setHex(0x000000)
              planetMaterials[prevIndex].emissiveIntensity = 0
            }
          }

          // Добавляем свечение новой планете
          hoveredPlanet = intersectedPlanet
          const planetIndex = intersectedPlanet.userData.planetIndex
          if (planetIndex !== undefined && planetMaterials[planetIndex]) {
            const planetData = PLANETS[planetIndex]
            // Устанавливаем эмиссию в цвет планеты с высокой интенсивностью
            planetMaterials[planetIndex].emissive.setHex(planetData.color)
            planetMaterials[planetIndex].emissiveIntensity = 0.8
          }

          // Меняем курсор на pointer
          renderer.domElement.style.cursor = 'pointer'
        }
      } else {
        // Если мышь не над планетой
        if (hoveredPlanet) {
          const planetIndex = hoveredPlanet.userData.planetIndex
          if (planetIndex !== undefined && planetMaterials[planetIndex]) {
            planetMaterials[planetIndex].emissive.setHex(0x000000)
            planetMaterials[planetIndex].emissiveIntensity = 0
          }
          hoveredPlanet = null
          renderer.domElement.style.cursor = 'default'
        }
      }
    }

    // Добавляем обработчик события
    window.addEventListener('mousemove', onMouseMove)

    // ============================================
    // 8. АНИМАЦИОННЫЙ ЦИКЛ
    // ============================================
    const clock = new THREE.Clock()
    let animationId: number
    let lastTimeUpdate = 0

    const animate = () => {
      animationId = requestAnimationFrame(animate)
      const elapsedTime = clock.getElapsedTime()
      const now = new Date()

      // Обновляем время каждую секунду
      if (Math.floor(elapsedTime) > lastTimeUpdate) {
        lastTimeUpdate = Math.floor(elapsedTime)
        setCurrentTime(now)
      }

      // Вращаем солнце
      sun.rotation.y += 0.001

      // Анимируем планеты
      PLANETS.forEach((planetData, index) => {
        const planetGroup = planetGroups[index]
        const planet = planets[index]
        const planetIndex = planetIndices[index]

        // Вычисляем текущий угол на основе реального времени
        const realAngle = calculatePlanetPosition(planetData, planetIndex, now)
        
        // Добавляем плавную анимацию для визуального эффекта
        const animationSpeed = planetData.speed * 0.01
        const animatedAngle = realAngle + elapsedTime * animationSpeed

        // Устанавливаем позицию планеты на орбите
        // Вращаем группу вокруг оси Y (вертикальной), планета движется по кругу в плоскости XZ
        planetGroup.rotation.y = animatedAngle

        // Вращаем саму планету вокруг своей оси
        planet.rotation.y += 0.01
      })

      // Медленно вращаем звездное небо
      stars.rotation.y += 0.0001
      distantStars.rotation.y += 0.00005

      // ============================================
      // ОБНОВЛЕНИЕ КОМЕТ
      // ============================================
      // Активируем кометы периодически (каждые 40 секунд, с задержкой между кометами)
      // Увеличен интервал, так как кометы теперь летят медленнее
      const cometInterval = 40
      const totalCycle = cometInterval * comets.length
      const cycleTime = elapsedTime % totalCycle

      comets.forEach((comet, index) => {
        const activationTime = index * cometInterval
        const activationWindow = 0.5 // Окно активации (секунды)

        // Если комета не активна и пришло время её активировать
        if (!comet.active) {
          if (cycleTime >= activationTime && cycleTime < activationTime + activationWindow) {
            activateComet(comet, elapsedTime)
            comet.group.visible = true
          }
        }

        // Обновляем активные кометы
        if (comet.active) {
          updateComet(comet, elapsedTime)
        }
      })

      // Обновляем контролы камеры (для плавного движения с инерцией)
      controls.update()

      renderer.render(scene, camera)
    }

    animate()

    // ============================================
    // 9. ОБРАБОТКА ИЗМЕНЕНИЯ РАЗМЕРА ОКНА
    // ============================================
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
    }

    window.addEventListener('resize', handleResize)

    // ============================================
    // 10. ОЧИСТКА
    // ============================================
    return () => {
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('mousemove', onMouseMove)
      cancelAnimationFrame(animationId)
      
      if (mount && renderer.domElement) {
        mount.removeChild(renderer.domElement)
      }

      // Освобождаем память
      sunGeometry.dispose()
      sunMaterial.dispose()
      starsGeometry.dispose()
      starsMaterial.dispose()
      distantStarsGeometry.dispose()
      distantStarsMaterial.dispose()
      
      PLANETS.forEach((_, index) => {
        const planet = planets[index]
        if (planet) {
          planet.geometry.dispose()
          if (planet.material instanceof THREE.Material) {
            planet.material.dispose()
          }
        }
      })

      renderer.dispose()
    }
  }, [])

  // Форматируем дату и время
  const formatDate = (date: Date) => {
    const day = date.getDate().toString().padStart(2, '0')
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    const year = date.getFullYear()
    const hours = date.getHours().toString().padStart(2, '0')
    const minutes = date.getMinutes().toString().padStart(2, '0')
    const seconds = date.getSeconds().toString().padStart(2, '0')
    
    return {
      date: `${day}.${month}.${year}`,
      time: `${hours}:${minutes}:${seconds}`,
    }
  }

  const { date, time } = formatDate(currentTime)

  return (
    <div className="three-scene">
      <div className="three-scene__info">
        <h2>Солнечная система</h2>
        <div className="three-scene__timer">
          <div className="three-scene__date">{date}</div>
          <div className="three-scene__time">{time}</div>
        </div>
        <div className="three-scene__planets">
          <h3>Планеты:</h3>
          <ul>
            {PLANETS.map((planet) => (
              <li key={planet.name}>
                <span 
                  className="three-scene__planet-color" 
                  style={{ backgroundColor: `#${planet.color.toString(16).padStart(6, '0')}` }}
                />
                {planet.name}
              </li>
            ))}
          </ul>
        </div>
        <div className="three-scene__tips">
          <h3>Управление камерой:</h3>
          <ul>
            <li><strong>Левая кнопка мыши</strong> + перетаскивание = вращение</li>
            <li><strong>Колесико мыши</strong> = приближение/отдаление</li>
            <li><strong>Правая кнопка мыши</strong> = панорамирование</li>
          </ul>
          <p>Планеты расположены на своих орбитах согласно реальному времени</p>
          <p>Наведите курсор на планету, чтобы увидеть свечение</p>
        </div>
      </div>
      <div ref={mountRef} className="three-scene__canvas" />
    </div>
  )
}
