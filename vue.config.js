const { defineConfig } = require('@vue/cli-service')

module.exports = defineConfig({
  transpileDependencies: true,
  lintOnSave: false,
  devServer: {
    port: 8080,
    // รัน API (Express + MySQL) พร้อมกับ npm run serve ในคำสั่งเดียว
    setupMiddlewares(middlewares) {
      const api = require('./server/api')
      middlewares.unshift({ name: 'leave-api', path: '/api', middleware: api })
      return middlewares
    }
  }
})
