<template>
  <div>
    <!--    面包屑导航-->
    <el-breadcrumb separator-class="el-icon-arrow-right">
      <el-breadcrumb-item :to="{ path: '/home' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>基础信息管理</el-breadcrumb-item>
      <el-breadcrumb-item>仓库信息</el-breadcrumb-item>
    </el-breadcrumb>
    <!--    卡片视图-->
    <el-card class="box-card" style="margin-top: 15px">
      <el-row :gutter="10">
        <el-col :span="3">
          <el-select v-model="queryStore.storeStatus" clearable @clear="setValueNull">
            <el-option v-for="(value, index) in storeEnum.storeStatusMap" :label="value" :key="index" :value="index"></el-option>
          </el-select>
        </el-col>
        <el-col :span="5">
          <el-input v-model="queryStore.storeName" placeholder="请输入仓库名称" clearable>
          </el-input>
        </el-col>
        <el-col :span="5">
          <el-input v-model="queryStore.storeAddress" placeholder="请输入仓库地址" clearable>
          </el-input>
        </el-col>
        <el-col :span="2"><el-button icon="el-icon-search" @click="queryStoreInfo" type="primary" plain>搜索</el-button></el-col>
      </el-row>
      <el-row :gutter="10" style="margin-top: 15px;">
        <el-col :span="1.5"><el-button type="info" icon="el-icon-plus" size="small" plain @click="addStoreVisible=true; clearAddEditGoodInfoForm()"
                                       v-if="permissionObj.baseInfo.storeManager.indexOf('addStore') > -1">添加仓库</el-button></el-col>
      </el-row>
      <el-row>
        <el-col>
          <el-table :data="storeData.storeList" style="width: 100%" stripe border v-loading="loading" :default-sort="{prop: 'id', order: 'descending'}">
            <el-table-column prop="id" label="仓库ID" sortable></el-table-column>
            <el-table-column prop="storeType" label="类型" sortable></el-table-column>
            <el-table-column prop="storeName" label="仓库名称" sortable></el-table-column>
            <el-table-column prop="storeAddress" label="地址"></el-table-column>
            <el-table-column prop="storeStatus" label="状态"></el-table-column>
            <el-table-column prop="storeArea" label="面积"></el-table-column>
            <el-table-column prop="storeDesc" label="描述"></el-table-column>
            <el-table-column prop="storeTotalPrice" label="总资产/元"></el-table-column>
            <el-table-column prop="projectNameValue" label="所属项目部" sortable></el-table-column>
            <el-table-column prop="remark" label="备注"></el-table-column>
            <el-table-column prop="" label="操作" width="182px">
              <template slot-scope="scope">
                <el-button type="info" size="small" icon="el-icon-edit" @click="editStoreInfo(scope.row.id)"
                           v-if="permissionObj.baseInfo.storeManager.indexOf('editStore') > -1">编辑</el-button>
                <el-button type="danger" size="small" icon="el-icon-delete" @click="deleteStoreInfo(scope.row.id)"
                           v-if="permissionObj.baseInfo.storeManager.indexOf('delStore') > -1">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-col>
      </el-row>
      <el-row>
        <el-col>
          <el-pagination
            :page-sizes="page_sizes"
            :page-size="queryStore.pageSize"
            :total="storeData.total"
            @size-change="changePageSize"
            @current-change = 'changeCurrent'
            @prev-click="prevPage"
            @next-click="nextPage"
            layout="total, sizes, prev, pager, next, jumper">
          </el-pagination>
        </el-col>
      </el-row>
    </el-card>

    <!--编辑出入库记录明细-->
    <el-dialog title="编辑仓库信息" :visible.sync="editVisible" width="40%">
      <div>
        <el-form label-position="right" label-width="100px" :model="addEditStoreForm" size="medium">
          <el-form-item label="仓库ID">
            <el-input v-model="addEditStoreForm.id" disabled></el-input>
          </el-form-item>
          <el-form-item label="仓库名称">
            <el-input v-model="addEditStoreForm.storeName"></el-input>
          </el-form-item>
          <el-form-item label="分类">
            <el-select v-model="addEditStoreForm.storeType" style="width: 100%">
              <el-option v-for="(value, index) in storeEnum.storedTypeMap" :label="value" :key="index" :value="index"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="地址">
            <el-input v-model="addEditStoreForm.storeAddress"></el-input>
          </el-form-item>
          <el-form-item label="面积">
            <el-input v-model="addEditStoreForm.storeArea"></el-input>
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="addEditStoreForm.storeStatus" style="width: 100%">
              <el-option v-for="(value, index) in storeEnum.storeStatusMap" :label="value" :key="index" :value="index"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="描述">
            <el-input v-model="addEditStoreForm.storeDesc"></el-input>
          </el-form-item>
          <el-form-item label="备注">
            <el-input v-model="addEditStoreForm.remark"></el-input>
          </el-form-item>
        </el-form>
        <div slot="footer" class="dialog-footer">
          <el-button @click="editVisible = false">取 消</el-button>
          <el-button type="primary" @click="confirmUpdateStore">确 定</el-button>
        </div>
      </div>
    </el-dialog>

    <!--添加记录明细-->
    <el-dialog title="添加仓库信息" :visible.sync="addStoreVisible" width="40%">
      <el-form label-position="right" label-width="90px" :model="addEditStoreForm" size="medium">
        <el-form-item label="仓库名称">
          <el-input v-model="addEditStoreForm.storeName"></el-input>
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="addEditStoreForm.storeType" style="width: 100%">
            <el-option v-for="(value, index) in storeEnum.storedTypeMap" :label="value" :key="index" :value="index"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="地址">
          <el-input v-model="addEditStoreForm.storeAddress"></el-input>
        </el-form-item>
        <el-form-item label="面积">
          <el-input v-model="addEditStoreForm.storeArea"></el-input>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="addEditStoreForm.storeStatus" style="width: 100%">
            <el-option v-for="(value, index) in storeEnum.storeStatusMap" :label="value" :key="index" :value="index"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="总资产">
          <el-input v-model="addEditStoreForm.storeTotalPrice"></el-input>
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="addEditStoreForm.storeDesc"></el-input>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="addEditStoreForm.remark"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="addStoreVisible = false">取 消</el-button>
        <el-button type="primary" @click="confirmAddStore">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'BaseInfoStore',
  props:{
    storeEnum:{},
    permissionObj:{
      baseInfo:{      //基础信息管理
        isNull:true,
        goodManager:[],
        storeManager:[],
      },
    }
  },
  data(){
    return{
      token: window.sessionStorage.getItem('token'),
      userId: window.sessionStorage.getItem('userID'),
      page_sizes:[5, 10, 20, 50],
      loading:true,
      storeData:{
        storeList:[],
        total:0,        //总记录条数
      },
      queryStore:{
        operateNo:'',
        traceLogId:'',
        storeName:'',
        storeAddress:'',
        storeStatus:'',
        pageIndex: 1,
        pageSize: 10,
      },
      addStoreVisible:false,
      editVisible:false,
      //添加+编辑对话框表单数据
      addEditStoreForm:{
        operateNo:'',
        traceLogId:'',
        id: '',
        storeName:'',
        storeType:'',
        storeAddress:'',
        storeStatus:'',
        storeArea:'',
        storeDesc:'',
        storeTotalPrice:'',
        remark:'',
      },
    }
},
  methods:{
    queryStoreInfo(){		//获取仓库中物资信息
      this.queryStore.operateNo = this.userId;
      this.queryStore.traceLogId = new Date().getTime();
      this.$http.post("store/queryStore",this.queryStore,{headers: {'token': this.token}}).then(res=>{
        console.log("仓库信息",res)
        if(res.data.success === true){
          this.storeData.storeList = res.data.result.list;
          this.storeData.total = res.data.result.total;
          this.queryStore.pageIndex = res.data.result.pageIndex;
          this.queryStore.pageSize = res.data.result.pageSize;
          this.loading = false
        }else {
          this.$message.error(res.data.errorMsg)
        }
      })
    },
    //编辑仓库信息返显
    editStoreInfo(id){
      this.clearAddEditGoodInfoForm();
      this.editVisible=true
      this.$http.post('store/queryDetailById', {id:id,operateNo:this.userId,traceLogId:new Date().getTime()},{headers: {'token': this.token}}).then(res=>{
        console.log("编辑仓库信息返显",res)
        if(res.data.success === true) {
          this.addEditStoreForm.id = res.data.result.id;
          this.addEditStoreForm.storeName = res.data.result.storeName;
          this.addEditStoreForm.storeType = res.data.result.storeType;
          this.addEditStoreForm.storeAddress = res.data.result.storeAddress;
          this.addEditStoreForm.storeTotalPrice = res.data.result.storeTotalPrice;
          this.addEditStoreForm.storeStatus = res.data.result.storeStatus;
          this.addEditStoreForm.storeArea = res.data.result.storeArea;
          this.addEditStoreForm.storeDesc = res.data.result.storeDesc;
          this.addEditStoreForm.remark = res.data.result.remark;
        }else {
          this.$message.error(res.data.errorMsg)
        }
      })
    },
    //确认更新仓库信息
    confirmUpdateStore(){
      this.addEditStoreForm.operateNo = this.userId;
      this.addEditStoreForm.traceLogId = new Date().getTime();
      this.$http.post('store/editStore',this.addEditStoreForm,{headers: {'token': this.token}}).then(res =>{
        console.log("确认更新仓库信息",res)
        if(res.data.success === true){
          this.$message.success('更新仓库信息成功！')
          this.editVisible=false
          this.queryStoreInfo()
        }else {
          this.$message.error(res.data.errorMsg)
        }
      })
    },
    //添加仓库
    confirmAddStore(){
      this.addEditStoreForm.operateNo = this.userId;
      this.addEditStoreForm.traceLogId = new Date().getTime();
      this.$http.post('store/addStore', this.addEditStoreForm,{headers: {'token': this.token}}).then(res=>{
        console.log('添加仓库', res)
        if (res.data.success === true){
          this.$message.success('添加仓库成功！')
          this.addStoreVisible=false
          this.queryStoreInfo()
          this.$emit('flushStoreEnum')
        }else {
          this.$message.error(res.data.errorMsg)
        }
      })
    },
    //清空编辑对象中的数据
    clearAddEditGoodInfoForm(){
      console.log("clearAddEditGoodInfoForm已执行")
      this.addEditStoreForm.storeName = '',
      this.addEditStoreForm.storeType = '',
      this.addEditStoreForm.storeAddress = '',
      this.addEditStoreForm.storeStatus = '',
      this.addEditStoreForm.storeArea = '',
      this.addEditStoreForm.storeDesc = '',
      this.addEditStoreForm.storeTotalPrice = '',
      this.addEditStoreForm.remark = ''
    },
    //删除仓库信息
    deleteStoreInfo(id) {
      console.log(id)
      this.$confirm('此操作将永久删除该记录, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$http.post('store/delStore', {id: id, operateNo: this.userId,traceLogId: new Date().getTime() },
          { headers: { 'token': this.token } }).then(res => {
          console.log('删除仓库信息success', res)
          if (res.data.success === true) {
            this.$message.success('删除成功！')
            this.queryStoreInfo()
            this.$emit('flushStoreEnum')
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
    setValueNull(){
      this.queryStore.storeStatus = ''
    },
    changePageSize(val){      //改变分页大小
      this.queryStore.pageSize = val
      this.queryStoreInfo()
    },
    changeCurrent(val){     //跳转页面
      this.queryStore.pageIndex = val
      this.queryStoreInfo()
    },
    prevPage(){           //上一页
      this.queryStore.pageIndex -= 1
      this.queryStoreInfo()
    },
    nextPage(){           //下一页
      this.queryStore.pageIndex += 1
      this.queryStoreInfo()
    }
  },
  created () {
    this.queryStoreInfo()
  }
}
</script>

<style scoped>

</style>
