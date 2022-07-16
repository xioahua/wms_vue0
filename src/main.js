// The Vue build version to load with the `import` command
// (runtime-only or standalone) has been set in webpack.base.conf with an alias.
import Vue from 'vue'
import App from './App'
import router from './router'
//导入全局样式
import './assets/css/global.css'
//ElementUI导入注册
import ElementUI from 'element-ui';
import 'element-ui/lib/theme-chalk/index.css';
Vue.use(ElementUI)
//axios注册并配置根路径
import axios from 'axios'
// axios.defaults.baseURL = 'http://localhost:8080/SMS/',
//axios.defaults.baseURL = 'http://1.15.187.57:8080/SMS/',
axios.defaults.baseURL = 'http://1.15.72.67:8080/SMS/',
// axios.defaults.baseURL = 'http://59.74.48.24:8080/SMS/',
Vue.prototype.$http= axios;

//MD5加密
import md5 from 'js-md5'
Vue.prototype.$md5 = md5

//全局导入Echarts
// import echarts from 'echarts'
// Vue.prototype.$echarts = echarts

axios.defaults.withCredentials = true       //每次请求都带上浏览器的cookie
Vue.config.productionTip = false

//导入进度条
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
axios.interceptors.request.use(config =>{
  NProgress.start();
  return config;
})
axios.interceptors.response.use(config =>{
  NProgress.done();
  return config;
})

/* eslint-disable no-new */
new Vue({
  el: '#app',
  router,
  components: { App, ElementUI},
  template: '<App/>'
})
