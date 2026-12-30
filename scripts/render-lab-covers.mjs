import sharp from 'sharp'
import { mkdir, writeFile } from 'node:fs/promises'

// Run node scripts/render-lab-covers.mjs to rebuild the 3:4 posters and their hover layers.
// Each composition is centered at (0, 0) on a square, with room above and below in the poster.
const out = 'frontend/public/images/lab-covers'
const group = (transform, content) => `<g transform="${transform}">${content}</g>`
const fade = (markup, opacity) => `<g opacity="${opacity}">${markup}</g>`
// The last pass catches the light on the edge of the glass, without outlining the backdrop.
function paint(element, colors) {
  const faces = colors.map(color => `<${element} fill="url(#${color})"/>`).join('')
  return faces + `<${element} fill="none" stroke="url(#rim)" stroke-width="3" stroke-linejoin="round"/>`
}
const path = (d, ...colors) => paint(`path d="${d}"`, colors)
const disk = (r, ...colors) => paint(`circle r="${r}"`, colors)
const rotate = (angle, body) => group(`rotate(${angle})`, body)
const rect = (x,y,w,h,r,...colors) => paint(`rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"`, colors)

// Color stops can include a fractional opacity, e.g. #407aff/.3.
const stops = colors => colors.map((color, i) => {
  const [ink, opacity = 1] = color.split('/')
  return `<stop offset="${i / (colors.length - 1)}" stop-color="${ink}" stop-opacity="${opacity}"/>`
}).join('')
const gradient = (id, colors, x2 = 1, y2 = 1, x1 = 0, y1 = 0) =>
  `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(colors)}</linearGradient>`
const radial = (id, colors, x = .5, y = .5, r = .5) =>
  `<radialGradient id="${id}" cx="${x}" cy="${y}" r="${r}">${stops(colors)}</radialGradient>`

const blue = ['#0c193b', '#193e92', '#397cf0', '#97cbff']
const indigo = ['#101638', '#2a378d', '#627efa', '#b6cbff']
const ice = ['#091f40', '#19467e', '#438ee5', '#9edbff']
const pearl = '#eff8ff'

function definitions([deep, mid, bright, light]) {
  return `<defs>
    ${gradient('rim', [pearl,light,bright+'/.78',light+'/.34',bright,light,pearl],.82,1,.12,0)}
    ${gradient('silk', [light,bright,mid,deep,'#090f23',mid,bright],.34,1)}
    ${gradient('fold', [deep,mid,bright,light,pearl],.92,0,.15,.9)}
    ${gradient('veil', [bright,mid+'/.86',deep+'/.74','#0d1935/.76'],0,1)}
    ${radial('shine', [pearl+'/.85',light+'/.46',bright+'/.22',bright+'/0'],.16,-.09,.73)}
    ${radial('reflection', [light,bright+'/.72',mid+'/.18',mid+'/0'],.78,1.06,.68)}
    ${radial('halo', [mid+'/.42',mid+'/.28',mid+'/.12',mid+'/.02',mid+'/0'])}
    ${gradient('prism', [light,bright,mid,deep,'#0b142a'],.33,.92,.72,.04)}
    ${radial('dusk', [bright,mid,deep,'#091122'],.48,-.16,1.22)}
    ${radial('star', [pearl,'#d8f3ff','#86c6ff','#4a83ff'],.5,.5,.55)}
  </defs>`
}

// A set of frosted columns sharing a baseline.
function token() {
  const side = gradient('side',['#96cfff/.44','#468bff/.17','#113781/.06','#091634/.24','#559aff/.27'],1,0)
  const cap = gradient('cap',[pearl,'#93d0ff','#3d7ff3'],.22,1)
  const bar = (x,h) => group(`translate(${x} 200)`,
    '<defs>' + side + cap + '</defs>' + path(`M-39 -${h}H39V0C39 20-39 20-39 0Z`,'veil','side')
    + group(`translate(0 -${h}) scale(1 .38)`,disk(39,'cap')))
  return {
    first:bar(-198,153), second:bar(-99,294), third:bar(0,219),
    fourth:bar(99,414), fifth:bar(198,326),
  }
}

// A modular layout leaving its last cell open for a spark.
function generative() {
  return {
    pane:rect(-218,-218,204,263,44,'prism','shine'),
    tile:rect(-218,70,204,148,42,'dusk','reflection'),
    panel:rect(12,4,206,214,44,'veil','reflection'),
    spark:path('M115-240C127-168 146-144 230-127C149-113 125-91 115-20C102-91 76-113 0-127C78-143 102-167 115-240Z','star'),
  }
}

function context() {
  const plane = path('M-252-15Q-282 0-252 15L-35 125Q0 142 35 125L252 15Q282 0 252-15L35-125Q0-142-35-125Z', 'veil', 'reflection')
  return {
    bottom:group('translate(0 112)',plane),
    center:plane,
    top:group('translate(0 -112)',plane),
  }
}

// Four colors sampled from a single fan.
function dna() {
  const swatch = (angle, tint) => {
    const id = 'sample'+angle
    const dye = gradient(id, tint.slice().reverse(),.24,1)
    const card = path('M-70 0V-350Q-70-384-36-384H36Q70-384 70-350V0A70 70 0 0 1-70 0Z',id)
    return `<defs>${dye}</defs>`+group(`translate(0 150) rotate(${angle})`,card)
  }
  return {
    violet:swatch(-42,['#151738','#3a3485','#7669d5','#ccc5ff']), indigo:swatch(-14,indigo),
    azure:swatch(14,blue), mint:swatch(42,ice)
      + group('translate(0 150)',disk(20,'silk')),
  }
}

// The slit and circular opening are cut out of the nib.
function editor() {
  const tip = 'M-125-108H125Q131-34 188 39L7 287V90A34 34 0 1 0-7 90V287L-188 39Q-131-34-125-108Z'
  const cut = path('M-188 39L-7 287V90Q-118 19-125-108Q-131-34-188 39Z','fold')
  const grip = rect(-132,-224,264,92,28,'prism','shine')
  return { nib:rotate(45, path(tip,'silk','shine')+fade(cut,.78)), grip:rotate(45,grip) }
}

function arena() {
  const lens = (colors, angle) => {
    const [deep, mid, bright, light] = colors
    const id = 'lens'+angle
    const dye = radial(id,['#071433/.35',deep+'/.52',mid+'/.76',bright,light,pearl],.23,.5,.78)
    return `<defs>${dye}</defs>` + rotate(angle,group('translate(-105 0)', disk(170,id,'shine')))
  }
  return { left:lens(blue,-25), right:lens(indigo,155) }
}

// Give just the crossing of the infinity ribbon a lighter face.
function canvas() {
  const ribbon = (d, dye, width = 82) => `<path d="${d}" stroke="url(#${dye})" stroke-width="${width}" fill="none"/>`
  const rise = 'M-155 111C-45 111 45-111 155-111'
  const loop = rise + 'C280-111 280 111 155 111C45 111-45-111-155-111C-280-111-280 111-155 111Z'
  const back = gradient('back', ['#112761','#569bff','#1e479c','#091328','#1949a2','#85c1ff','#233d80'],1,.25,0,.75)
  const front = gradient('front', ['#253e93/0','#3168dc/.92','#8ec7ff','#5a97ff','#508df8/.85','#425cbd/0'],.93,0,.07,0)
  return { loop:'<defs>' + back + front + '</defs>' + rotate(-26, ribbon(loop,'rim',88) + ribbon(loop,'back') + ribbon(rise,'front')) }
}

// Staggered spans on a trace timeline.
function trace() {
  return {
    first:rect(-250,-172,355,88,44,'prism','shine'),
    second:rect(-139,-44,285,88,44,'fold','shine'),
    third:rect(-14,84,264,88,44,'prism','shine'),
  }
}

function replay() {
  const rewind = path('M-227 42A231 231 0 1 0-163-163L-204-204L-217-58L-78-78L-117-117A166 166 0 1 1-166 0Z','silk','reflection')
  const play = path('M-53-75Q-53-99-32-87L91-12Q109 0 91 12L-32 87Q-53 99-53 75Z','fold','shine')
  return { rewind, play }
}

// Two profiles share the same contour, one receding behind the other.
function personality() {
  const head = 'M-104 222V149C-104 73-196 62-196-66C-196-284 118-285 131-92Q133-68 142-51L190 20Q200 42 178 46L139 49L126 125Q122 151 96 150L29 145V222Z'
  return {
    far:group('translate(99 -20) scale(.88)', path(head,'dusk')),
    near:group('translate(-74 8)',path(head,'prism','shine')),
  }
}

function agents() {
  const bubble = path('M-162 0C-162-178 162-178 162 0Q162 72 81 113L99 179L-9 133C-92 133-162 79-162 0Z','prism','shine')
  return {
    first:group('translate(-94 -94) scale(-1 1)',bubble),
    second:group('translate(109 60)',bubble),
  }
}

function prompts() {
  const cover = path('M-262-150C-177-159-74-138-6-76V192C-74 147-153 129-262 145Z','silk','reflection')
  const leaf = path('M-196-213C-96-195-46-157-6-86V192Q-56 88-196 65Z','prism','shine')
  const mirror = page => group('scale(-1 1)',page)
  return { cover:cover+mirror(cover), left:leaf, right:mirror(leaf) }
}

const covers = {
  token:[token,blue], generative:[generative,indigo], context:[context,ice], dna:[dna,blue],
  editor:[editor,indigo], arena:[arena,blue], canvas:[canvas,blue], trace:[trace,ice],
  replay:[replay,blue], personality:[personality,indigo], agents:[agents,ice], prompts:[prompts,blue],
}

const width = 1200
const coverHeight = 800 * 4 / 3
const insetY = (coverHeight - 800) / 2
const gutter = 6
const percent = (n, total) => `${+(n * 100 / total).toFixed(4)}%`
const manifest = {}
await mkdir(out, { recursive:true })
for (const [name, [draw, colors]] of Object.entries(covers)) {
  const parts = draw()
  const render = (content, viewHeight = 800) => sharp(Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${viewHeight * width / 800}" viewBox="0 0 800 ${viewHeight}">
      ${definitions(colors)}${content}</svg>`))
  const backdrop = '<rect width="100%" height="100%" fill="#030609"/>'
    + group(`translate(400 ${coverHeight/2})`, '<circle r="480" fill="url(#halo)"/>')
  await render(backdrop,coverHeight).webp({quality:94}).toFile(`${out}/${name}.webp`)

  // A gutter between sprites keeps the adjacent layers out of the tilted posters.
  let stripHeight = gutter
  let stripWidth = 0
  const tiles = []
  for (const [part, svg] of Object.entries(parts)) {
    const {data, info} = await render(group('translate(400 400)',svg)).trim({threshold:1}).png().toBuffer({resolveWithObject:true})
    const {width:w, height:h, trimOffsetLeft:x, trimOffsetTop:y} = info
    tiles.push({ part, input:data, top:stripHeight, w, h, x:-x, y:-y })
    stripWidth = Math.max(stripWidth, w + gutter * 2)
    stripHeight += h + gutter
  }
  await sharp({create:{width:stripWidth,height:stripHeight,channels:4,background:'#0000'}})
    .composite(tiles.map(({ input, top })=>({input, top, left:gutter})))
    .webp({quality:94}).toFile(`${out}/${name}-parts.webp`)

  manifest[name] = Object.fromEntries(tiles.map(({part,x,y,w,h,top})=>[part, {
    left:percent(x,width), top:percent(y,width), width:percent(w,width), height:percent(h,width),
    backgroundSize:`${percent(stripWidth,w)} ${percent(stripHeight,h)}`,
    backgroundPosition:`${percent(gutter,stripWidth-w)} ${percent(top,stripHeight-h)}`,
  }]))
}
const rows = Object.entries(manifest).map(([name,parts])=>{
  const entries = Object.entries(parts).map(([key,style])=>`    "${key}": ${JSON.stringify(style)}`)
  return `  "${name}": {\n${entries.join(',\n')}\n  }`
})
const inset = `${percent(insetY,coverHeight)} 0%`
await writeFile('frontend/src/components/lab/coverLayers.json', `{\n  "inset": "${inset}",\n${rows.join(',\n')}\n}\n`)
