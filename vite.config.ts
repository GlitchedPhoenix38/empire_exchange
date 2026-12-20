import {defineConfig} from 'vite'

// Keep the engine cacheable across gameplay changes. Three's renderer imports
// its math and scene types from core, so give each its own stable boundary.
export default defineConfig({
  build:{rollupOptions:{output:{
    manualChunks(id){
      if(id.endsWith('/three/build/three.core.js'))return 'three-core'
      if(id.endsWith('/three/build/three.module.js'))return 'three-renderer'
    }
  }}}
})
