<template>
  <div>
    <!--    面包屑导航-->
    <el-breadcrumb separator-class="el-icon-arrow-right">
      <el-breadcrumb-item :to="{ path: '/home' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>基础信息管理</el-breadcrumb-item>
      <el-breadcrumb-item>物资信息</el-breadcrumb-item>
    </el-breadcrumb>
    <!--    卡片视图-->
    <el-card class="box-card" style="margin-top: 15px">
      <el-row :gutter="10">
        <el-col :span="3">
          <el-select v-model="queryGoodInfo.goodType" clearable @clear="setValueNull">
            <el-option v-for="(value, index) in storeEnum.goodTypeMap" :label="value" :key="index" :value="index"></el-option>
          </el-select>
        </el-col>
        <el-col :span="7">
          <el-input v-model="queryGoodInfo.goodName" placeholder="请输入物资名称" clearable>
          </el-input>
        </el-col>
        <el-col :span="2"><el-button icon="el-icon-search" @click="getGoodInfo" type="primary" plain>搜索</el-button></el-col>
      </el-row>
      <el-row :gutter="10" style="margin-top: 15px;">
        <el-col :span="1.5"><el-button type="info" icon="el-icon-plus" size="small" plain @click="addGoodInfoVisible=true; clearAddEditGoodInfoForm()"
                                       v-if="permissionObj.baseInfo.goodManager.indexOf('addStoreGood') > -1">添加物资</el-button></el-col>
        <el-col :span="1.5"><el-button type="warning" icon="el-icon-top-right" size="small" plain @click="importGoodInfoVisible=true"
                                       v-if="permissionObj.baseInfo.goodManager.indexOf('importGoodInfo') > -1">导入物资</el-button></el-col>
        <el-col :span="1.5"><el-button type="success" icon="el-icon-bottom-right" size="small" plain @click="exportGoodInfo">导出物资</el-button></el-col>
      </el-row>
      <el-row>
        <el-col>
          <el-table :data="goodInfoData.goodInfoList" style="width: 100%" stripe border v-loading="loading" :default-sort="{prop: 'id', order: 'descending'}">
            <el-table-column prop="id" label="物资ID" sortable></el-table-column>
            <el-table-column prop="goodType" label="分类" sortable></el-table-column>
            <el-table-column prop="goodName" label="物资名称" sortable></el-table-column>
            <el-table-column prop="goodSize" label="规格"></el-table-column>
            <el-table-column prop="goodUnits" label="单位"></el-table-column>
            <el-table-column prop="goodValue" label="单价/元" sortable></el-table-column>
            <el-table-column prop="remark" label="备注"></el-table-column>
            <el-table-column prop="" label="操作" width="182px">
              <template slot-scope="scope">
                <el-button type="info" size="small" icon="el-icon-edit" @click="editGoodInfo(scope.row.id)"
                           v-if="permissionObj.baseInfo.goodManager.indexOf('editStoreGood') > -1">编辑</el-button>
                <el-button type="danger" size="small" icon="el-icon-delete" @click="deleteGoodInfo(scope.row.id)"
                           v-if="permissionObj.baseInfo.goodManager.indexOf('delStoreGood') > -1">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-col>
      </el-row>
      <el-row>
        <el-col>
          <el-pagination
            :page-sizes="page_sizes"
            :page-size="queryGoodInfo.pageSize"
            :total="goodInfoData.total"
            @size-change="changePageSize"
            @current-change = 'changeCurrent'
            @prev-click="prevPage"
            @next-click="nextPage"
            layout="total, sizes, prev, pager, next, jumper">
          </el-pagination>
        </el-col>
      </el-row>
    </el-card>

    <!--编辑物资信息-->
    <el-dialog title="编辑物资信息" :visible.sync="editVisible" width="40%">
      <div class="editMingXiForm">
        <el-form label-position="right" label-width="100px" :model="addEditGoodInfoForm" size="medium">
          <el-form-item label="记录ID">
            <el-input v-model="addEditGoodInfoForm.id" disabled></el-input>
          </el-form-item>
          <el-form-item label="物资名称">
            <el-input v-model="addEditGoodInfoForm.goodName"></el-input>
          </el-form-item>
          <el-form-item label="单位">
            <el-select v-model="addEditGoodInfoForm.goodUnits" style="width: 100%">
              <el-option v-for="(value, index) in storeEnum.goodUnitMap" :label="value" :key="index" :value="index"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="物资分类">
            <el-select v-model="addEditGoodInfoForm.goodType" style="width: 100%">
              <el-option v-for="(value, index) in storeEnum.goodAllTypeMap" :label="value" :key="index" :value="index"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="物资规格">
            <el-input v-model="addEditGoodInfoForm.goodSize"></el-input>
          </el-form-item>
          <el-form-item label="单价">
            <el-input v-model="addEditGoodInfoForm.goodValue"></el-input>
          </el-form-item>
          <el-form-item label="备注">
            <el-input v-model="addEditGoodInfoForm.remark"></el-input>
          </el-form-item>
        </el-form>
        <div slot="footer" class="dialog-footer">
          <el-button @click="editVisible = false">取 消</el-button>
          <el-button type="primary" @click="confirmUpDateGoodInfo">确 定</el-button>
        </div>
      </div>
    </el-dialog>
    <!--添加物资-->
    <el-dialog title="添加物资信息" :visible.sync="addGoodInfoVisible" width="40%">
      <el-form label-position="right" label-width="90px" :model="addEditGoodInfoForm" size="medium">
        <el-form-item label="物资名称">
          <el-input type="text" v-model="addEditGoodInfoForm.goodName"></el-input>
        </el-form-item>
        <el-form-item label="物资分类">
          <el-select v-model="addEditGoodInfoForm.goodType" style="width: 100%">
            <el-option v-for="(value, index) in storeEnum.goodAllTypeMap" :label="value" :key="index" :value="index"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="单位">
          <el-select v-model="addEditGoodInfoForm.goodUnits" style="width: 100%">
            <el-option v-for="(value, index) in storeEnum.goodUnitMap" :label="value" :key="index" :value="index"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="规格">
          <el-input type="text" v-model="addEditGoodInfoForm.goodSize"></el-input>
        </el-form-item>
        <el-form-item label="单价">
          <el-input type="text" v-model="addEditGoodInfoForm.goodValue"></el-input>
        </el-form-item>
        <el-form-item label="备注">
          <el-input type="textarea" v-model="addEditGoodInfoForm.remark"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="addGoodInfoVisible = false">取 消</el-button>
        <el-button type="primary" @click="confirmAddGoodInfo">确 定</el-button>
      </div>
    </el-dialog>

    <!--导入记录明细-->
    <el-dialog :title="'导入物资'" :visible.sync="importGoodInfoVisible" width="40%">
      <el-steps :active="2" align-center>
        <el-step title="下载模板并填写" icon="el-icon-edit">
          <template slot="description">
            <el-button type="info" size="small" plain>
              <a :href="this.$http.defaults.baseURL + 'commons/fileSource/downGoodInfo?token=' + this.token">下载</a>
            </el-button>
          </template>
        </el-step>
        <el-step title="上传填写好的模板" icon="el-icon-upload">
          <template slot="description">
            <el-upload ref="uploadFile" class="upload-demo" :action="this.$http.defaults.baseURL +'store/importGoodInfo'" :headers="{'token': this.token}"
                       :auto-upload="false" :on-success="uploadSuccess" :on-error="uploadError" :data="{operateNo:userId, traceLogId:new Date().getTime()}" :limit="1">
              <el-button size="small" type="primary" plain>上传</el-button>
            </el-upload>
          </template>
        </el-step>
        <el-step title="点击提交" icon="el-icon-s-promotion">
          <template slot="description">
            <el-button type="danger" size="small" plain @click="confirmImport">提交导入</el-button>
          </template>
        </el-step>
      </el-steps>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'BaseInfoGoods',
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
      goodInfoData:{
        goodInfoList:[],
        total:0,        //总记录条数
      },
      queryGoodInfo:{
        operateNo:'',
        traceLogId:'',
        goodName:'',
        goodType:'',
        pageIndex: 1,
        pageSize: 10,
      },
      editVisible:false,
      addGoodInfoVisible:false,
      importGoodInfoVisible:false,
      //编辑对话框表单数据
      addEditGoodInfoForm:{
        operateNo:'',
        traceLogId:'',
        id: '',
        goodSupply: '',
        goodName: '',
        goodSize: '',
        goodType: '',
        goodUnits: '',
        goodValue: '',
        remark: '',
      },
    }
  },
  methods:{
    getGoodInfo(){		//获取仓库中物资信息
      this.queryGoodInfo.operateNo = this.userId;
      this.queryGoodInfo.traceLogId = new Date().getTime();
      this.$http.post("store/queryStoreGoodList",this.queryGoodInfo,{headers: {'token': this.token}}).then(res=>{
        console.log("物资信息",res)
        if(res.data.success === true){
          this.goodInfoData.goodInfoList = res.data.result.list;
          this.goodInfoData.total = res.data.result.total;
          this.queryGoodInfo.pageIndex = res.data.result.pageIndex;
          this.queryGoodInfo.pageSize = res.data.result.pageSize;
          this.loading = false
        }else {
          this.$message.error(res.data.errorMsg)
        }
      })
    },
    //编辑物资信息,物资信息返显
    editGoodInfo(id){
      this.clearAddEditGoodInfoForm();
      let traceLogId = new Date().getTime();
      this.editVisible=true
      this.$http.post('store/queryStoreGoodById', {id:id,operateNo:this.userId,traceLogId:traceLogId},{headers: {'token': this.token}}).then(res=>{
        console.log("编辑物资信息",res)
        if(res.data.success === true){
          this.addEditGoodInfoForm.id = res.data.result.id;
          this.addEditGoodInfoForm.goodName = res.data.result.goodName;
          this.addEditGoodInfoForm.goodSize = res.data.result.goodSize;
          this.addEditGoodInfoForm.goodSupply = res.data.result.goodSupply;
          this.addEditGoodInfoForm.goodType = res.data.result.goodType;
          this.addEditGoodInfoForm.goodUnits = res.data.result.goodUnits;
          this.addEditGoodInfoForm.goodValue = res.data.result.goodValue;
          this.addEditGoodInfoForm.remark = res.data.result.remark;
        }else {
          this.$message.error(res.data.errorMsg)
        }
      })
    },
    //确认更新物资
    confirmUpDateGoodInfo(){
      this.addEditGoodInfoForm.operateNo = this.userId;
      this.addEditGoodInfoForm.traceLogId = new Date().getTime();
      this.$http.post('store/editStoreGood',this.addEditGoodInfoForm,{headers: {'token': this.token}}).then(res =>{
        console.log("确认更新物资信息",res)
        if(res.data.success === true){
          this.$message.success('更新物资信息成功！')
          this.editVisible=false
          this.getGoodInfo()
        }else {
          this.$message.error(res.data.errorMsg)
        }
      })
    },
    //删除物资信息
    deleteGoodInfo(id){
      console.log(id)
      let traceLogId = new Date().getTime();
      this.$confirm('此操作将永久删除该记录, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$http.post('store/delStoreGood',{id:id, operateNo:this.userId,traceLogId:traceLogId},
          {headers: {'token': this.token}}).then(res=>{
          console.log('删除物资信息success',res)
          if (res.data.success === true){
            this.$message.success('删除成功！')
            this.getGoodInfo()
            this.$emit('flushStoreEnum')
          }else{
            this.$message.error(res.data.errorMsg)
          }
        }, err=>{
          this.$message.error('删除失败，状态码：'+ err.response.data.status +'，错误信息：'+ err.response.data.error)
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消删除'
        });
      });
    },
    //添加物资
    confirmAddGoodInfo(){
      this.addEditGoodInfoForm.operateNo = this.userId;
      this.addEditGoodInfoForm.traceLogId = new Date().getTime();
      this.$http.post('store/addStoreGood', this.addEditGoodInfoForm,{headers: {'token': this.token}}).then(res=>{
        console.log('添加物资', res)
        if (res.data.success === true){
          this.$message.success('添加物资成功！')
          this.addGoodInfoVisible=false
          this.getGoodInfo()
          this.$emit('flushStoreEnum')
        }else {
          this.$message.error(res.data.errorMsg)
        }
      })
    },
    //清空编辑对象中的数据
    clearAddEditGoodInfoForm(){
      console.log("clearAddEditGoodInfoForm已执行")
      this.addEditGoodInfoForm.goodSupply = '',
      this.addEditGoodInfoForm.goodName = '',
      this.addEditGoodInfoForm.goodSize = '',
      this.addEditGoodInfoForm.goodType = '',
      this.addEditGoodInfoForm.goodUnits = '',
      this.addEditGoodInfoForm.goodValue = '',
      this.addEditGoodInfoForm.remark = ''
    },
    //确认导入
    confirmImport(){
      this.$refs.uploadFile.submit();
      setTimeout(()=>{
        this.$refs.uploadFile.clearFiles();
      },1000)
      this.importGoodInfoVisible = false
    },
    //导入成功回调
    uploadSuccess(res){
      console.log("成功",res.result)
      if(res.success === false) return this.$message.error(res.errorMsg)
      this.$message.success("已解析"+res.result.totalNum+"条，导入成功"+ res.result.avaliableNum +"条，已存在"+res.result.existGoodNames.length+"条")
      this.$emit('flushStoreEnum')
    },
    //导入失败回调
    uploadError(res) {
      console.log("失败",res)
      if(res.success === false) return this.$message.error(res.errorMsg)
    },
    //导出物资信息
    exportGoodInfo(){
      let traceLogId = new Date().getTime();
      this.$confirm('是否导出所有物资信息?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type:'info'
      }).then(() => {
        this.$http.post('commons/fileSource/exportGoodInfo',{operateNo:this.userId,traceLogId:traceLogId},{headers: {'token': this.token},
          responseType:'blob'}).then(res =>{
          console.log("导出物资信息",res);
          if (res.status === 200){
            const a = document.createElement('a');
            document.body.appendChild(a);
            a.href = window.URL.createObjectURL(res.data);
            a.download = '物资信息导出.xls';
            a.click();
            window.URL.revokeObjectURL(res.data);
          }else {
            this.$message.error(res.statusText)
          }
        }).catch(() => {
          this.$message.info('已取消导出')
        });
      })
    },
    //清空下拉数据
    setValueNull(){
      this.queryGoodInfo.goodType = ''
    },
    changePageSize(val){      //改变分页大小
      this.queryGoodInfo.pageSize = val
      this.getGoodInfo()
    },
    changeCurrent(val){     //跳转页面
      this.queryGoodInfo.pageIndex = val
      this.getGoodInfo()
    },
    prevPage(){           //上一页
      this.queryGoodInfo.pageIndex -= 1
      this.getGoodInfo()
    },
    nextPage(){           //下一页
      this.queryGoodInfo.pageIndex += 1
      this.getGoodInfo()
    }
  },
  created () {
    this.getGoodInfo()
  }
}
</script>

<style scoped>

</style>
