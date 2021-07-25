import Vue from 'vue'
import Router from 'vue-router'

Vue.use(Router)

const router = new Router({
  routes: [
    { path: '/', redirect: '/login' },
    { path: '/login', component: () => import('../components/Login') },
    {
      path: '/home',
      component: () => import('../components/Home'),
      children:[  //定义一个子路由，并在home页面中放置路由点位符
        {path:"/home", redirect:"/welcome"},
        {path:"/welcome", component:()=> import('../components/Welcome')},
        //出入库记录审批
        {path:"/Approve", component:()=> import('../components/Approve')},
        //入库
        {path:"/addRecord", component:()=> import('../components/addRecord/addRecord')},
        {path:"/addRecordMingXi", component:()=> import('../components/addRecord/addRecordMingXi')},
        //出库
        {path:"/outRecord", component:()=> import('../components/addRecord/outRecord')},
        {path:"/outRecordMingXi", component:()=> import('../components/addRecord/outRecordMingXi')},
        //库存管理
        {path:"/stockManagement", component:()=> import('../components/stock/StockManagement')},
        //基础物资信息
        {path:"/baseInfoGoods", component:()=> import('../components/baseInfo/BaseInfoGoods')},
        {path:"/baseInfoRepository", component:()=> import('../components/baseInfo/BaseInfoStore')},
        //人员信息
        {path:"/storeAdmin", component:()=> import('../components/admin/StoreAdmin')},
        //系统管理
        {path:"/updatePassWord", component:()=> import('../components/system/UpdatePassWord')},
        {path:"/userOperationRecorder", component:()=> import('../components/system/UserOperationRecorder')},
        {path:"/accessRecord", component:()=> import('../components/system/AccessRecord')},
      ]
    },
  ]
})

//为路由对象,添加beforeEach导航守卫
router.beforeEach((to, from, next) => {
  //如果用户访问的登录页,直接放行
  if (to.path === '/login') return next()
  //从sessionStorage中获取到保存的token值
  const tokenStr = window.sessionStorage.getItem('token')
  //如果么有token,强制跳转到登录页
  if (!tokenStr) {
    return next('/login')
  }
  next()
})
export default router
