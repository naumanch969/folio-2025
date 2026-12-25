import * as THREE from 'three/webgpu'

const rowHeight = 27
const rowGap = 5
const padding = 2
const pixelsPerUnit = 100
const density = 2

// Red draws the letters and green the background behind them, as the career material expects
export const createLabel = (rows) =>
{
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d')
    const getFont = (row) => `${row === 0 ? 700 : 400} 25px Helvetica, Arial, sans-serif`

    const widths = rows.map((text, row) =>
    {
        context.font = getFont(row)
        return Math.ceil(context.measureText(text).width) + padding * 2
    })
    const width = Math.max(...widths)
    const height = rows.length * (rowHeight + rowGap) - rowGap

    canvas.width = width * density
    canvas.height = height * density
    context.scale(density, density)
    context.textBaseline = 'middle'

    rows.forEach((text, row) =>
    {
        const y = row * (rowHeight + rowGap)
        context.font = getFont(row)
        context.fillStyle = '#00ff00'
        context.fillRect(0, y, widths[row], rowHeight)
        context.fillStyle = '#ff0000'
        context.fillText(text, padding, y + rowHeight * 0.5 + 1)
    })

    const texture = new THREE.CanvasTexture(canvas)
    texture.flipY = false
    texture.minFilter = THREE.LinearFilter
    texture.magFilter = THREE.LinearFilter
    texture.generateMipmaps = false

    return { texture, width: width / pixelsPerUnit, height: height / pixelsPerUnit }
}
