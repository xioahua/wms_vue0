<template>
  <div id="app">
    <el-container class="home_container">
      <el-header>
        <!-- 导航栏标题 -->
        <div style="align-content: center">
          <router-link to="/welcome">
            <img src="../assets/images/logo.png" style="width: 400px; height: 55px" alt="logo">
          </router-link>
          <span style="color:#fff; font-size: 14pt;">智能仓库管理系统</span>
        </div>
        <div style="color:#fff; font-size: 13pt;">
          欢迎：<span v-text="projectNameCn" style="padding-right: 15px"></span><span v-text="username" style="padding-right: 15px"></span>
          <el-link style="margin-right: 12px">
            <router-link :to="{ path: '/Approve' }" style="font-size: 12pt; color: white;"
                         v-if="permissionObj.approve.approveManager.indexOf('agreeAndRejectApprove') > -1">
              <el-badge :value="total" :max="10" class="item">
                <el-button size="small" type="success" style="background-color: unset; font-size: 14pt">审批</el-button>
              </el-badge>
            </router-link>
          </el-link>
          <el-button type="warning" @click="logout"><b>登出</b></el-button>
        </div>
      </el-header>
      <!-- 轮播图区域-->
      <el-carousel height="220px" :interval="6000">
        <el-carousel-item v-for="item in 4" :key="item">
          <img :src="require('../assets/images/0' + item + '.jpg')" alt="">
        </el-carousel-item>
      </el-carousel>
      <!-- 此处遇到如果container中页面内容过高，导致轮播图被覆盖情况，可使用绝对布局 -->
      <el-container style="position: absolute; top: 300px; width: 100%;">
        <el-aside style="background-color: #F5F5F5;">
          <el-menu class="el-menu-vertical-demo" background-color="#F5F5F5" text-color="#000000" unique-opened
                   active-text-color="#66CCFF" router :default-active="$route.path">
           <!--入库管理-->
            <el-submenu index="/addOut" v-if="!permissionObj.inManager.isNull">
              <template slot="title">
                <i class="el-icon-circle-plus"></i>
                <span>入库管理</span>
              </template>
              <el-menu-item index="/addRecord" v-if="permissionObj.inManager.inRecordManager.length>0">
                <template slot="title"><i class="el-icon-s-operation"></i><span>入库记录</span></template>
              </el-menu-item>
              <el-menu-item index="/addRecordMingXi" v-if="permissionObj.inManager.inRecordDetailManager.length>0">
                <template slot="title"><i class="el-icon-s-operation"></i><span>入库明细</span></template>
              </el-menu-item>
            </el-submenu>
            <!--出库管理-->
            <el-submenu index="/subRecord" v-if="!permissionObj.outManager.isNull">
              <template slot="title">
                <i class="el-icon-remove"></i>
                <span>出库管理</span>
              </template>
              <el-menu-item index="/outRecord" v-if="permissionObj.outManager.outRecordManager.length>0">
                <template slot="title"><i class="el-icon-s-operation"></i><span>出库记录</span></template>
              </el-menu-item>
              <el-menu-item index="/outRecordMingXi" v-if="permissionObj.outManager.outRecordDetailManager.length>0">
                <template slot="title"><i class="el-icon-s-operation"></i><span>出库明细</span></template>
              </el-menu-item>
            </el-submenu>
            <!--库存管理-->
            <el-submenu index="/storeManagement" v-if="!permissionObj.kuCun.isNull">
              <template slot="title">
                <i class="el-icon-s-home"></i>
                <span>库存管理</span>
              </template>
              <el-menu-item index="/stockManagement" v-if="permissionObj.kuCun.kuCunManager.length>0">
                <template slot="title"><i class="el-icon-s-operation"></i><span>库存查询</span></template>
              </el-menu-item>
            </el-submenu>
              <!--基础信息管理-->
              <el-submenu index="/goodsManagement" v-if="!permissionObj.baseInfo.isNull">
                <template slot="title">
                  <i class="el-icon-s-goods"></i>
                  <span>基础信息管理</span>
                </template>
                <el-menu-item index="/baseInfoGoods" v-if="permissionObj.baseInfo.goodManager.length>0">
                  <template slot="title"><i class="el-icon-s-operation"></i><span>物资信息</span></template>
                </el-menu-item>
                <el-menu-item index="/baseInfoRepository" v-if="permissionObj.baseInfo.storeManager.length>0">
                  <template slot="title"><i class="el-icon-s-operation"></i><span>仓库信息</span></template>
                </el-menu-item>
              </el-submenu>
              <!--人员信息管理-->
              <el-submenu index="/storeAdmin" v-if="!permissionObj.admin.isNull">
                <template slot="title">
                  <i class="el-icon-s-custom"></i>
                  <span>人员信息管理</span>
                </template>
                <el-menu-item index="/storeAdmin" v-if="permissionObj.admin.adminManager.length>0">
                  <template slot="title"><i class="el-icon-s-operation"></i><span>仓库管理员信息</span></template>
                </el-menu-item>
              </el-submenu>
              <!--系统管理-->
              <el-submenu index="/SystemManagement" v-if="!permissionObj.system.isNull">
                <template slot="title">
                  <i class="el-icon-s-tools"></i>
                  <span>系统管理</span>
                </template>
                <el-menu-item index="/updatePassWord" v-if="permissionObj.system.systemManager.indexOf('passwordModify')>-1">
                  <template slot="title"><i class="el-icon-s-operation"></i><span>修改密码</span></template>
                </el-menu-item>
<!--                <el-menu-item index="/userOperationRecorder">-->
<!--                  <template slot="title"><i class="el-icon-s-operation"></i><span>操作日志</span></template>-->
<!--                </el-menu-item>-->
<!--                <el-menu-item index="/accessRecord">-->
<!--                  <template slot="title"><i class="el-icon-s-operation"></i><span>登陆日志</span></template>-->
<!--                </el-menu-item>-->
              </el-submenu>
            </el-menu>
        </el-aside>
          <el-container>
            <el-main>
              <!-- 返回顶部，需要放在父容器的首行才有效 -->
              <el-backtop style="background-color: #d4d4d4">
                <i class="el-icon-caret-top"></i>
              </el-backtop>
              <router-view :storeEnum="storeEnum" :permissionObj="permissionObj" @flushStoreEnum="getStoreEnum"
                           @queryInOurOutRecord="queryInOurOutRecord" @logout="logout"></router-view>    <!-- 主页面功能组件路由点位符-->
            </el-main>
            <el-footer >
              <div style="line-height: 30px;">
                <p style="text-align: center; margin: 0;">大唐四川电力检修运营有限公司&emsp;地址：成都市青羊区蜀金路1号金沙万瑞中心1幢306号&emsp;&emsp;电话：028-61678068</p>
                <p style="text-align: center; margin: 0;">西安天比高智能科技有限公司&emsp;版权所有&emsp;&emsp;Copyright © 2021 &emsp;陕ICP备 17014456 号 &emsp;&emsp;技术支持：15991672983</p>
              </div>
            </el-footer>
          </el-container>
        </el-container>
      </el-container>
  </div>
</template>

<script>
export default {
  name: 'Home',
  data () {
    return {
      storeEnum:[],
      token: window.sessionStorage.getItem('token'),
      userId: window.sessionStorage.getItem('userID'),
      roleId: window.sessionStorage.getItem('roleId'),
      username: window.sessionStorage.getItem('userName'),
      projectNameCn: window.sessionStorage.getItem('projectNameCn'),

      queryRolePermissionForm:{
        operateNo:'',
        roleId: '',
        pageSize:100,
        traceLogId:''
      },
      permissionObj: {
        admin:{       //管理员信息管理
          isNull:true,
          adminManager:[],
        },
        baseInfo:{      //基础信息管理
          isNull:true,
          goodManager:[],
          storeManager:[],
        },
        kuCun:{       //库存管理
          isNull:true,
          kuCunManager:[],
        },
        approve:{     //审批权限
          isNull: true,
          approveManager:[]
        },
        inManager:{
          isNull:true,
          inRecordDetailManager:[],
          inRecordManager:[],
        },
        outManager:{
          isNull:true,
          outRecordDetailManager:[],
          outRecordManager:[],
        },
        roleAndPermission:{     //角色和权限管理
          isNull:true,         //false表示空
          roleManager:[],
          permissionManager:[],
          rolePermissionManager:[]
        },
        system:{    //系统管理权限
          isNull:true,
          systemManager:[],
        },
      },
      total: 0,  //用于展示待审批记录条数
    }
  },
  methods:{
    getStoreEnum(){		//获取下拉枚举值
      this.$http.post("enums/storeEnum",{operateNo: this.userId, traceLogId:new Date().getTime()},
        {headers: {'token': this.token}}).then(res=>{
        console.log("Home页面的枚举", res)
        if (res.data.errorCode === '403'){
          this.$message.error(res.data.errorMsg);
          this.$router.push('/login')
          return
        }
        this.storeEnum = res.data.result;
      });
    },
    logout(){       //退出
      this.$confirm('是否退出当前账号?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$http.get('/account/logout?userId=' + this.userId + '&token=' + this.token).then(res => {
          console.log('退出', res)
          this.$message({
            type: 'info',
            message: '已成功退出当前账号，请重新登陆！'
          });
        })
        window.sessionStorage.clear();
        this.$router.push('/login')
      }).catch(() => {
      });
    },
    //查询角色权限
    queryRolePermissionList(){
      this.queryRolePermissionForm.operateNo = this.userId;
      this.queryRolePermissionForm.traceLogId = new Date().getTime();
      this.queryRolePermissionForm.roleId = this.roleId;
      this.$http.post('/rolePermission/queryRolePermissionList', this.queryRolePermissionForm,{headers: {'token': this.token}}).then(res=>{
        console.log('HOME查询角色权限',res)
        if (res.data.success === true){
          //管理员信息管理权限
          let admin = res.data.result.rolePermissionMap.admin
          if (admin !== null && admin !== undefined){       //排除如果没有admin权限，admin值为undefined
            this.permissionObj.admin.isNull = false
            if (admin.adminManager !== undefined) {
              for (let i = 0; i < admin.adminManager.length; i++) {
                this.permissionObj.admin.adminManager.push(admin.adminManager[i].permission);
              }
            }
          }
          //基础信息管理权限
          let baseInfo = res.data.result.rolePermissionMap.baseInfo
          if (baseInfo !== null && baseInfo !== undefined){
            this.permissionObj.baseInfo.isNull = false
            if (baseInfo.goodManager !== undefined){
              for (let i=0; i < baseInfo.goodManager.length; i++){
                this.permissionObj.baseInfo.goodManager.push(baseInfo.goodManager[i].permission);
              }
            }
            if (baseInfo.storeManager !== undefined){
              for (let i=0; i < baseInfo.storeManager.length; i++){
                this.permissionObj.baseInfo.storeManager.push(baseInfo.storeManager[i].permission);
              }
            }
          }
          //库存管理权限
          let kuCun = res.data.result.rolePermissionMap.kuCun
          if (kuCun !== null && kuCun !== undefined){
            this.permissionObj.kuCun.isNull = false
            if (kuCun.kuCunManager !== undefined) {
              for (let i = 0; i < kuCun.kuCunManager.length; i++) {
                this.permissionObj.kuCun.kuCunManager.push(kuCun.kuCunManager[i].permission);
              }
            }
          }
          // 入库权限
          let inManager = res.data.result.rolePermissionMap.inManager
          if (inManager !== null && inManager !== undefined) {
            this.permissionObj.inManager.isNull = false
            if (inManager.inRecordDetailManager !== undefined) {
              for (let i = 0; i < inManager.inRecordDetailManager.length; i++) {
                this.permissionObj.inManager.inRecordDetailManager.push(inManager.inRecordDetailManager[i].permission);
              }
            }
            if (inManager.inRecordManager !== undefined) {
              for (let i = 0; i < inManager.inRecordManager.length; i++) {
                this.permissionObj.inManager.inRecordManager.push(inManager.inRecordManager[i].permission);
              }
            }
          }
          // 出库权限
          let outManager = res.data.result.rolePermissionMap.outManager
          if (outManager !== null && outManager !== undefined) {
            this.permissionObj.outManager.isNull = false
            if (outManager.outRecordManager !== undefined) {
              for (let i = 0; i < outManager.outRecordManager.length; i++) {
                this.permissionObj.outManager.outRecordManager.push(outManager.outRecordManager[i].permission);
              }
            }
            if (outManager.outRecordDetailManager !== undefined) {
              for (let i = 0; i < outManager.outRecordDetailManager.length; i++) {
                this.permissionObj.outManager.outRecordDetailManager.push(outManager.outRecordDetailManager[i].permission);
              }
            }
          }
          //审批权限
          let approve = res.data.result.rolePermissionMap.approve
          if (approve !== null && approve !== undefined){
            this.permissionObj.approve.isNull = false
            if (approve.approveManager !== undefined) {
              for (let i = 0; i < approve.approveManager.length; i++) {
                this.permissionObj.approve.approveManager.push(approve.approveManager[i].permission);
              }
            }
          }
          //系统管理权限
          let system = res.data.result.rolePermissionMap.system
          if (system !== null && system !== undefined){
            this.permissionObj.system.isNull = false
            if (system.systemManager !== undefined) {
              for (let i = 0; i < system.systemManager.length; i++) {
                this.permissionObj.system.systemManager.push(system.systemManager[i].permission);
              }
            }
          }
          console.log('****',this.permissionObj)
        }
      })
    },
    queryInOurOutRecord(){		// 查询待审批记录列表
      let queryParameter={
        operateNo: '',
        traceLogId:'',
        recordStatus:'APPROVE_ING',     //点击审批后，默认查询待审批记录
      }
      queryParameter.operateNo = this.userId;
      queryParameter.traceLogId = new Date().getTime();
      this.$http.post("/store/queryApproveRecord", queryParameter,{headers: {'token': this.token}}).then(res=>{
        console.log("待审批记录列表++",res)
        if (res.data.errorCode === '403'){
          this.$message.error(res.data.errorMsg);
          this.$router.push('/login')
          return
        }
        this.total = res.data.result.total;
      })
    },
  },
  created () {
    this.queryRolePermissionList();
    this.getStoreEnum();
    this.queryInOurOutRecord();
  }
}
</script>

<style scoped>
#app .home_container {
  position: absolute;
  width: 100%;
  height: 100%;
}

.el-header div { /*设置el-header中的div流式布局，水平居中*/
  display: flex;
  align-items: center;
}
.el-menu{
  border-right: none;    /*避免边缘锯齿*/
}

.el-header {
  display: flex;
  background-color: #CE000A;
  padding: 0 10px;
  justify-content: space-between;
  align-items: center;
}

.el-footer {
  background-color: #EAEDF1;
  line-height: 65px;
}

.el-aside {
  color: #333;
  width: 15% !important;
  text-align: left;
  line-height: 200px;
}

.el-main {
  color: #333;
  text-align: center;
  padding-top: 0;
  height: 100%
}
</style>
