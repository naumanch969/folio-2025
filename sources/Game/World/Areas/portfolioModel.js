import * as THREE from 'three/webgpu'
import { Font } from 'three/addons/loaders/FontLoader.js'
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js'
import helvetiker from '../../../fonts/name.typeface.json'

// Replaces the personal parts of Bruno's areas model with ours, before the areas read it

const font = new Font(helvetiker)

const createTextMesh = (text, size, depth, template) =>
{
    const geometry = new TextGeometry(text, { font, size, depth, curveSegments: 6, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.02, bevelSegments: 1 })
    geometry.center()

    // The palette texture holds one flat color per area, so every vertex shares the same uv
    const paletteUv = new THREE.Vector2().fromBufferAttribute(template.geometry.attributes.uv, 0)
    const uvs = geometry.attributes.uv
    for(let i = 0; i < uvs.count; i++)
        uvs.setXY(i, paletteUv.x, paletteUv.y)

    geometry.computeBoundingBox()

    const mesh = new THREE.Mesh(geometry, template.material)
    mesh.name = template.name
    mesh.quaternion.copy(template.quaternion)
    mesh.userData = { ...template.userData }

    const collider = new THREE.Object3D()
    collider.name = 'cuboid'
    geometry.boundingBox.getSize(collider.scale)
    mesh.add(collider)

    return mesh
}

const getMesh = (object) => object.isMesh ? object : object.getObjectByProperty('isMesh', true)

const setName = (landing, name) =>
{
    const letters = landing.children.filter(child => child.name.startsWith('refLetters')).sort((a, b) => a.position.x - b.position.x)
    const first = letters[0]
    const last = letters[letters.length - 1]
    const halfLetter = first.position.clone().sub(last.position).setLength(0.6)
    const start = first.position.clone().add(halfLetter)
    const end = last.position.clone().sub(halfLetter)
    const ground = first.position.y - 0.725

    // Measure at size 1, then scale the whole name to the space the original name took
    const gap = 0.12
    const space = 0.5
    const advance = (character) => character === ' ' ? space : createTextMesh(character, 1, 0.3, first).geometry.boundingBox.max.x * 2 + gap
    const widths = [...name].map(advance)
    const total = widths.reduce((sum, width) => sum + width, 0) - gap
    const size = start.distanceTo(end) / total
    const direction = end.clone().sub(start).normalize()

    // Keeps the last letters out of the grass
    start.addScaledVector(direction, -1.5)

    let offset = 0
    for(const [ i, character ] of [...name].entries())
    {
        const width = widths[i] * size

        if(character !== ' ')
        {
            const mesh = createTextMesh(character, size, 0.4, first)
            mesh.position.copy(start).addScaledVector(direction, offset + (width - gap * size) * 0.5)
            mesh.position.y = ground + mesh.geometry.boundingBox.max.y
            landing.add(mesh)
        }

        offset += width
    }

    for(const letter of letters)
        letter.removeFromParent()
}

const removeChildren = (area, names) =>
{
    for(const name of names)
        area.children.find(child => child.name.startsWith(name))?.removeFromParent()
}

// The plinths share one mesh, so the unused ones are cut out of its triangles
const removePlinths = (social) =>
{
    const base = social.children.find(child => child.name === 'physicalFixed002')
    const mesh = social.children.find(child => child.name === 'Cube133')
    const removed = base.children.filter(child => [ 'cuboid041', 'cuboid042', 'cuboid045', 'cuboid048', 'cuboid049' ].includes(child.name))
    const { index, attributes: { position } } = mesh.geometry

    const isKept = (vertices) =>
    {
        const x = vertices.reduce((sum, vertex) => sum + position.getX(vertex), 0) / 3
        const z = vertices.reduce((sum, vertex) => sum + position.getZ(vertex), 0) / 3
        return removed.every(plinth => Math.hypot(plinth.position.x - x, plinth.position.z - z) > 1.7)
    }

    const kept = []
    for(let i = 0; i < index.count; i += 3)
    {
        const vertices = [ index.getX(i), index.getX(i + 1), index.getX(i + 2) ]
        if(isKept(vertices))
            kept.push(...vertices)
    }

    mesh.geometry.setIndex(kept)

    for(const plinth of removed)
        plinth.removeFromParent()
}

const setSocial = (social) =>
{
    const find = (name) => social.children.find(child => child.name.startsWith(name))

    // Website sign, in place of the YouTube logo
    const youtube = find('youtube')
    const website = createTextMesh('www', 0.55, 0.3, getMesh(youtube))
    website.name = 'websitePhysicalDynamic'
    website.position.copy(youtube.position)
    website.position.y += website.geometry.boundingBox.max.y - getMesh(youtube).geometry.boundingBox.max.y
    social.add(website)

    // Initial on the plinth, in place of Bruno's statue
    const statue = find('refStatue')
    const initial = createTextMesh('N', 3.2, 0.9, getMesh(statue))
    initial.position.copy(statue.position)
    initial.position.y = statue.position.y - 2.48 + initial.geometry.boundingBox.max.y
    initial.rotation.y = Math.PI * 0.25
    social.add(initial)

    removeChildren(social, [ 'youtube', 'refStatue', 'bluesky', 'discord', 'twitch', 'xPhysical', 'onlyfans', 'refFan', 'refOnlyFans', 'sudo', 'baguira', 'boy' ])
    removePlinths(social)
}

export const personalize = (areas) =>
{
    setName(areas.find(child => child.name.startsWith('landing')), 'NAUMAN CHAUDHRY')
    setSocial(areas.find(child => child.name.startsWith('social')))
    removeChildren(areas.find(child => child.name.startsWith('projects')), [ 'cube024', 'medal', 'refel003' ])
}
