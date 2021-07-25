<template>
  <div>
    <!--    面包屑导航-->
    <el-breadcrumb separator-class="el-icon-arrow-right">
      <el-breadcrumb-item :to="{ path: '/home' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>人员信息管理</el-breadcrumb-item>
      <el-breadcrumb-item>管理员信息</el-breadcrumb-item>
    </el-breadcrumb>
    <!--    卡片视图-->
    <el-card class="box-card" style="margin-top: 15px">
      <el-row :gutter="10">
        <el-col :span="5">
          <el-input v-model="queryAdmin.adminName" placeholder="请输入管理员姓名" clearable>
          </el-input>
        </el-col>
        <el-col :span="2"><el-button icon="el-icon-search" @click="queryAdminInfo" type="primary" plain>搜索</el-button></el-col>
      </el-row>
      <el-row :gutter="10" style="margin-top: 15px;">
        <el-col :span="1.5"><el-button type="info" icon="el-icon-plus" size="small" plain @click="addVisible=true; clearAddEditGoodInfoForm()"
                                       v-if="permissionObj.admin.adminManager.indexOf('addRepositoryAdmin') > -1">添加管理员</el-button></el-col>
      </el-row>
      <el-row>
        <el-col>
          <el-table :data="adminData.adminList" style="width: 100%" stripe border v-loading="loading" :default-sort="{prop: 'id', order: 'descending'}">
            <el-table-column prop="id" label="管理员ID" sortable></el-table-column>
            <el-table-column prop="name" label="姓名" sortable></el-table-column>
            <el-table-column prop="sex" label="性别"></el-table-column>
            <el-table-column prop="address" label="地址"></el-table-column>
            <el-table-column prop="adminBelongCompanyName" label="所属分公司"></el-table-column>
            <el-table-column prop="projectName" label="所属项目部"></el-table-column>
            <el-table-column prop="birth" label="生日"></el-table-column>
            <el-table-column prop="tel" label="电话"></el-table-column>
            <el-table-column prop="roleId" label="角色"></el-table-column>
            <el-table-column prop="" label="操作" width="182px" >
              <template slot-scope="scope">
                <el-button type="info" size="small" icon="el-icon-edit" @click="editAdminInfo(scope.row.id)"
                           v-if="permissionObj.admin.adminManager.indexOf('updateRepositoryAdmin') > -1">编辑</el-button>
                <el-button type="danger" size="small" icon="el-icon-delete" @click="deleteAdminInfo(scope.row.id)"
                           v-if="permissionObj.admin.adminManager.indexOf('deleteRepositoryAdmin') > -1">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-col>
      </el-row>
      <el-row>
        <el-col>
          <el-pagination
            :page-sizes="page_sizes"
            :page-size="queryAdmin.pageSize"
            :total="adminData.total"
            @size-change="changePageSize"
            @current-change = 'changeCurrent'
            @prev-click="prevPage"
            @next-click="nextPage"
            layout="total, sizes, prev, pager, next, jumper">
          </el-pagination>
        </el-col>
      </el-row>
    </el-card>

    <!--编辑管理员信息-->
    <el-dialog title="编辑管理员信息" :visible.sync="editVisible" width="40%">
        <el-form label-position="right" label-width="100px" :model="addEditAdminForm" size="medium">
          <el-form-item label="管理员ID">
            <el-input v-model="addEditAdminForm.id" disabled></el-input>
          </el-form-item>
          <el-form-item label="姓名">
            <el-input v-model="addEditAdminForm.name"></el-input>
          </el-form-item>
          <el-form-item label="性别">
            <el-select v-model="addEditAdminForm.sex" style="width: 100%">
              <el-option label="男" key="男" value="男"></el-option>
              <el-option label="女" key="女" value="女"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="联系电话">
            <el-input v-model="addEditAdminForm.tel"></el-input>
          </el-form-item>
          <el-form-item label="联系地址">
            <el-input v-model="addEditAdminForm.address"></el-input>
          </el-form-item>
          <el-form-item label="出生日期" >
            <el-date-picker v-model="addEditAdminForm.birth" :editable="false" type="date" placeholder="出生日期" style="width: 100%">
            </el-date-picker>
          </el-form-item>
          <el-form-item label="角色">
            <el-select v-model="addEditAdminForm.roleId" style="width: 100%">
              <el-option v-for="(value, index) in storeEnum.roleType" :label="value" :key="index" :value="index"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="所属分公司">
            <el-select v-model="addEditAdminForm.adminBelongCompany" style="width: 100%">
              <el-option v-for="(value, index) in storeEnum.companyType" :label="value" :key="index" :value="index"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="所属项目部">
            <el-select v-model="addEditAdminForm.projectName" style="width: 100%">
              <el-option v-for="(value, index) in storeEnum.projectType" :label="value" :key="index" :value="index"></el-option>
            </el-select>
          </el-form-item>
        </el-form>
        <div slot="footer" class="dialog-footer">
          <el-button @click="editVisible = false">取 消</el-button>
          <el-button type="primary" @click="confirmUpdateAdminInfo">确 定</el-button>
        </div>
    </el-dialog>

    <!--添加管理员信息-->
    <el-dialog title="添加管理员信息" :visible.sync="addVisible" width="40%">
      <el-form label-position="right" label-width="100px" :model="addEditAdminForm" size="medium">
        <el-form-item label="姓名">
          <el-input v-model="addEditAdminForm.name"></el-input>
        </el-form-item>
        <el-form-item label="性别">
          <el-select v-model="addEditAdminForm.sex" style="width: 100%">
            <el-option label="男" key="男" value="男"></el-option>
            <el-option label="女" key="女" value="女"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="联系电话">
          <el-input v-model="addEditAdminForm.tel"></el-input>
        </el-form-item>
        <el-form-item label="联系地址">
          <el-input v-model="addEditAdminForm.address"></el-input>
        </el-form-item>
        <el-form-item label="出生日期" >
          <el-date-picker v-model="addEditAdminForm.birth" :editable="false" type="date" placeholder="出生日期" style="width: 100%">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="角色">
          <el-select v-model="addEditAdminForm.roleId" style="width: 100%">
            <el-option v-for="(value, index) in storeEnum.roleType" :label="value" :key="index" :value="index"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="所属分公司">
          <el-select v-model="addEditAdminForm.adminBelongCompany" style="width: 100%">
            <el-option v-for="(value, index) in storeEnum.companyType" :label="value" :key="index" :value="index"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="所属项目部">
          <el-select v-model="addEditAdminForm.projectName" style="width: 100%">
            <el-option v-for="(value, index) in storeEnum.projectType" :label="value" :key="index" :value="index"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="addVisible = false">取 消</el-button>
        <el-button type="primary" @click="confirmAddAmdin">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'StoreAdmin',
  props:{
    storeEnum:{},
    permissionObj:{
      admin:{       //仓库管理员信息管理
        isNull:true,
        adminManager:[],
      },
    }
  },
  data() {
    return {
      token: window.sessionStorage.getItem('token'),
      userId: window.sessionStorage.getItem('userID'),
      page_sizes:[5, 10, 20, 50],
      loading: true,
      adminData: {
        adminList: [],
        total: 0,        //总记录条数
      },
      queryAdmin: {
        operateNo: '',
        traceLogId: '',
        adminName: '',
        pageIndex: 1,
        pageSize: 10,
      },
      addVisible: false,
      editVisible: false,
      //编辑对话框表单数据
      addEditAdminForm: {
        operateNo: '',
        traceLogId: '',
        id: '',
        name: '',
        tel:'',
        sex: '',
        address: '',
        adminBelongCompany: '',
        projectName: '',
        roleId: '',
        birth: '',
      },
    }
  },
  methods:{
    queryAdminInfo(){		//查询管理员列表
      // if(this.permissionObj.admin.adminManager.indexOf('selectListByCondition') === -1) return this.$message.error('该用户无此权限！')
      this.queryAdmin.operateNo = this.userId;
      this.queryAdmin.traceLogId = new Date().getTime();
      this.$http.post("store/selectListByCondition",this.queryAdmin,{headers: {'token': this.token}}).then(res=>{
        console.log("查询管理员列表",res)
        if(res.data.success === true){
          this.adminData.adminList = res.data.result.list;
          this.adminData.total = res.data.result.total;
          this.queryAdmin.pageIndex = res.data.result.pageIndex;
          this.queryAdmin.pageSize = res.data.result.pageSize;
          this.loading = false
        }
      })
    },
    //编辑管理员信息返显
    editAdminInfo(id){
      this.clearAddEditGoodInfoForm()
      this.editVisible=true
      this.$http.post('store/selectDetailById', {id:id,operateNo:this.userId,traceLogId:new Date().getTime()},{headers: {'token': this.token}}).then(res=>{
        console.log("编辑管理员信息返显",res)
        this.addEditAdminForm.id = res.data.result.id;
        this.addEditAdminForm.name = res.data.result.name;
        this.addEditAdminForm.address = res.data.result.address;
        this.addEditAdminForm.sex = res.data.result.sex;
        this.addEditAdminForm.adminBelongCompany = res.data.result.adminBelongCompanyName;
        this.addEditAdminForm.projectName = res.data.result.projectName;
        this.addEditAdminForm.roleId = res.data.result.roleId;
        this.addEditAdminForm.tel = res.data.result.tel;
        this.addEditAdminForm.birth = res.data.result.birth;
      })
    },
    //确认修改管理员
    confirmUpdateAdminInfo() {
      this.addEditAdminForm.operateNo = this.userId;
      this.addEditAdminForm.traceLogId = new Date().getTime();
      this.$http.post('/store/updateRepositoryAdmin', this.addEditAdminForm, { headers: { 'token': this.token } }).then(res => {
        console.log("确认修改管理员", res)
        if (res.data.success === true){
          this.$message.success('修改管理员成功！')
          this.editVisible = false
          this.queryAdminInfo()
        }else {
          this.$message.error(res.data.errorMsg)
        }
      })
    },
    //添加管理员
    confirmAddAmdin() {
      this.addEditAdminForm.operateNo = this.userId;
      this.addEditAdminForm.traceLogId = new Date().getTime();
      this.$http.post('store/addRepositoryAdmin', this.addEditAdminForm, { headers: { 'token': this.token } }).then(res => {
        console.log('添加管理员', res)
        if (res.data.success === true) {
          this.$message.success('添加管理员成功！')
          this.addVisible = false
          this.queryAdminInfo()
        } else {
          this.$message.error(res.data.errorMsg)
        }
      })
    },
    //删除管理员
    deleteAdminInfo(id) {
      console.log(id)
      this.$confirm('此操作将永久删除该记录, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$http.post('store/deleteRepositoryAdmin', {id: id, operateNo: this.userId,traceLogId: new Date().getTime()},
          { headers: { 'token': this.token } }).then(res => {
          console.log('删除管理员', res)
          if (res.data.success === true) {
            this.$message.success('删除成功！')
            this.queryAdminInfo()
          } else {
            this.$message.error(res.data.errorMsg)
          }
        }, err => {
          this.$message.error('删除失败，状态码：' + err.response.data.status + '，错误信息：' + err.response.data.error)
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消删除'
        });
      });
    },
    //清空编辑对象中的数据
    clearAddEditGoodInfoForm(){
      console.log("clearAddEditGoodInfoForm已执行")
      this.addEditAdminForm.name = '',
      this.addEditAdminForm.tel = '',
      this.addEditAdminForm.sex = '',
      this.addEditAdminForm.address = '',
      this.addEditAdminForm.adminBelongCompany = '',
      this.addEditAdminForm.projectName = '',
      this.addEditAdminForm.roleId = '',
      this.addEditAdminForm.birth = ''
    },
    changePageSize(val){      //改变分页大小
      this.queryAdmin.pageSize = val
      this.queryAdminInfo()
    },
    changeCurrent(val){     //跳转页面
      this.queryAdmin.pageIndex = val
      this.queryAdminInfo()
    },
    prevPage(){           //上一页
      this.queryAdmin.pageIndex -= 1
      this.queryAdminInfo()
    },
    nextPage(){           //下一页
      this.queryAdmin.pageIndex += 1
      this.queryAdminInfo()
    }
  },
  created () {
    this.queryAdminInfo()
  }
}
</script>

<style scoped>

</style>
