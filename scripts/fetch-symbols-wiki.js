// Fetch party symbol images using Wikipedia/Wikimedia APIs (no CSE or API key required)
// Usage: node scripts/fetch-symbols-wiki.js

const fs = require('fs')
const path = require('path')
const https = require('https')

const queries = require('./party-queries.json')
const outDir = path.join(__dirname, '..', 'public', 'images')
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true })

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, res => {
      let data = ''
      res.on('data', chunk => { data += chunk })
      res.on('end', () => {
        try { resolve(JSON.parse(data)) } catch (e) { reject(e) }
      })
    }).on('error', reject)
  })
}

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest)
    https.get(url, res => {
      if (res.statusCode !== 200) {
        file.close()
        try { fs.unlinkSync(dest) } catch(e){}
        return reject(new Error('Failed to download ' + url + ' status ' + res.statusCode))
      }
      res.pipe(file)
      file.on('finish', () => file.close(() => resolve(dest)))
    }).on('error', err => {
      file.close()
      try { fs.unlinkSync(dest) } catch(e){}
      reject(err)
    })
  })
}

async function findImageFor(query) {
  try {
    const s = encodeURIComponent(query)
    const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${s}&format=json&utf8=1`
    const searchRes = await fetchJson(searchUrl)
    const hits = searchRes.query && searchRes.query.search && searchRes.query.search.length ? searchRes.query.search : []
    if (hits.length === 0) throw new Error('No wikipedia hits')
    const title = hits[0].title

    // Try to get a page thumbnail
    const titleEnc = encodeURIComponent(title)
    const thumbUrl = `https://en.wikipedia.org/w/api.php?action=query&titles=${titleEnc}&prop=pageimages&format=json&pithumbsize=500`
    const thumbRes = await fetchJson(thumbUrl)
    const pages = thumbRes.query && thumbRes.query.pages ? thumbRes.query.pages : null
    if (pages) {
      const page = Object.values(pages)[0]
      if (page && page.thumbnail && page.thumbnail.source) return page.thumbnail.source
    }

    // Fallback: get images listed on page then retrieve imageinfo for first File
    const imagesUrl = `https://en.wikipedia.org/w/api.php?action=query&titles=${titleEnc}&prop=images&format=json`
    const imagesRes = await fetchJson(imagesUrl)
    const pages2 = imagesRes.query && imagesRes.query.pages ? imagesRes.query.pages : null
    if (pages2) {
      const page2 = Object.values(pages2)[0]
      if (page2 && page2.images && page2.images.length) {
        // find first File: entry that's likely an image
        for (const img of page2.images) {
          if (!img.title || !img.title.toLowerCase().startsWith('file:')) continue
          const fileTitle = encodeURIComponent(img.title)
          const infoUrl = `https://en.wikipedia.org/w/api.php?action=query&titles=${fileTitle}&prop=imageinfo&iiprop=url&format=json`
          try {
            const infoRes = await fetchJson(infoUrl)
            const pgs = infoRes.query && infoRes.query.pages ? infoRes.query.pages : null
            if (pgs) {
              const p = Object.values(pgs)[0]
              if (p && p.imageinfo && p.imageinfo[0] && p.imageinfo[0].url) return p.imageinfo[0].url
            }
          } catch (e) {
            // continue trying next image
          }
        }
      }
    }

    throw new Error('No image found for ' + query)
  } catch (e) {
    throw e
  }
}

async function fetchImageFor(key, query) {
  try {
    const imgUrl = await findImageFor(query)
    const extMatch = imgUrl.match(/\.([a-zA-Z0-9]+)(?:\?|$)/)
    const ext = extMatch ? extMatch[1] : 'jpg'
    const fileName = `${key}.${ext}`
    const dest = path.join(outDir, fileName)
    await downloadFile(imgUrl, dest)
    console.log(`Saved ${key} -> ${fileName}`)
    return `/images/${fileName}`
  } catch (e) {
    console.error('Error fetching image for', key, e.message)
    return null
  }
}

;(async () => {
  const mapping = {}
  for (const [k, q] of Object.entries(queries)) {
    console.log('Searching for', k, q)
    const img = await fetchImageFor(k, q)
    if (img) mapping[k] = img
  }
  const mapPath = path.join(outDir, 'symbol-map.json')
  fs.writeFileSync(mapPath, JSON.stringify(mapping, null, 2), 'utf8')
  console.log('Wrote mapping to', mapPath)
})()
