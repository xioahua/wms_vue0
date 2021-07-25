<template>
  <div>
    <!--    面包屑导航-->
    <el-breadcrumb separator-class="el-icon-arrow-right">
      <el-breadcrumb-item :to="{ path: '/home' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>出库管理</el-breadcrumb-item>
      <el-breadcrumb-item>出库记录明细</el-breadcrumb-item>
    </el-breadcrumb>
    <!--卡片视图-->
    <el-card class="box-card" style="margin-top: 15px">
      <el-row :gutter="10">
        <el-col :span="3">
          <el-select v-model="queryParameter.goodStore" clearable @clear="setValueNull"> <!--仓库-->
            <el-option v-for="(value, index) in storeEnum.storeMap" :label="value" :key="index" :value="index"></el-option>
          </el-select>
        </el-col>
        <el-col :span="3">
            <el-input v-model="queryParameter.goodName" placeholder="物资名称" clearable>
            </el-input>
        </el-col>
        <el-col :span="3">
          <el-input v-model="queryParameter.inOutNumber" placeholder="出库单号" clearable>
          </el-input>
        </el-col>
        <el-col :span="2" style="margin-left: 10px"><el-button icon="el-icon-search" @click="queryRecordMingXi" type="primary" plain>搜索</el-button></el-col>
      </el-row>
      <el-row style="margin-top: 15px">
        <el-col :span="2">
          <el-button type="info" icon="el-icon-plus" size="small" plain @click="addRecordMingXiVisible=true;clearAddEditGoodInfoForm()"
                     v-if="permissionObj.outManager.outRecordDetailManager.indexOf('singleStoreInOrOutAdd') > -1">添加出库明细</el-button>
        </el-col>
      </el-row>
      <el-row>
        <el-col>
          <el-table :data="RecordMingXiData.RecordMingXiList" style="width: 100%" stripe border ref="recordTable" v-loading="loading"
                    :default-sort = "{prop: 'id', order: 'descending'}">
            <el-table-column prop="detailId" label="明细ID" sortable></el-table-column>
            <el-table-column prop="goodType" label="物资分类"></el-table-column>
            <el-table-column prop="goodName" label="物资名称" sortable></el-table-column>
            <el-table-column prop="goodSize" label="规格" sortable></el-table-column>
            <el-table-column prop="goodUnits" label="单位"></el-table-column>
            <el-table-column prop="goodActualNum" label="出库数量" width="120px"></el-table-column>
            <el-table-column prop="goodStoreName" label="仓库名" sortable></el-table-column>
            <el-table-column prop="inOutNumber" label="出库单号" sortable width="170px"></el-table-column>
            <el-table-column prop="goodValue" label="物资总价" sortable></el-table-column>
            <el-table-column prop="status" label="明细状态"></el-table-column>
            <el-table-column prop="remark" label="备注"></el-table-column>
            <el-table-column label="操作" width="190px">
              <template slot-scope="scope">
                <el-button type="info" size="small" icon="el-icon-edit" @click="editRecordMingXi(scope.row.detailId)" v-show="scope.row.status === '有效'"
                           v-if="permissionObj.outManager.outRecordDetailManager.indexOf('singleStoreInOrOutEdit') > -1">编辑</el-button>
                <el-button type="danger" size="small" icon="el-icon-delete" @click="deleteRecordMingXi(scope.row.detailId)" v-show="scope.row.status === '有效'"
                           v-if="permissionObj.outManager.outRecordDetailManager.indexOf('singleStoreInOrOutDelete') > -1">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-col>
      </el-row>
      <el-row>
        <el-col>
          <!--分页-->
          <el-pagination
            :page-sizes="page_sizes"
            :page-size="queryParameter.pageSize"
            :total="RecordMingXiData.total"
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
    <el-dialog title="编辑出库记录明细" :visible.sync="editVisible" width="40%">
      <div class="editMingXiForm">
        <el-form label-position="right" label-width="100px" :model="editForm" size="medium">
          <el-form-item label="记录ID">
            <el-input v-model="editForm.id" disabled></el-input>
          </el-form-item>
          <el-form-item label="物资名称">
            <el-input v-model="editForm.goodName" disabled></el-input>
          </el-form-item>
          <el-form-item label="出库编号">
            <el-input v-model="editForm.inOutNumber" disabled></el-input>
          </el-form-item>
          <el-form-item label="单位">
            <el-select v-model="editForm.goodUnits" style="width: 100%" disabled>
              <el-option v-for="(value, index) in storeEnum.goodUnitMap" :label="value" :key="index" :value="index"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="物资分类">
            <el-select v-model="editForm.goodType" style="width: 100%" disabled>
              <el-option v-for="(value, index) in storeEnum.goodTypeMap" :label="value" :key="index" :value="index"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="仓库名称">
            <el-select v-model="editForm.goodStore" style="width: 100%" disabled>
              <el-option v-for="(value, index) in storeEnum.storeMap" :label="value" :key="index" :value="index"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="物资规格">
            <el-input v-model="editForm.goodSize" disabled></el-input>
          </el-form-item>
          <el-form-item label="单价">
            <el-input v-model="editForm.goodValue" disabled></el-input>
          </el-form-item>
          <el-form-item label="出库数量">
            <el-input v-model="editForm.goodActualNum"></el-input>
          </el-form-item>
          <el-form-item label="记录状态">
            <el-select v-model="editForm.status" style="width: 100%">
              <el-option v-for="(value, index) in {'VALID':'有效','INVALID':'无效'}" :label="value" :key="index" :value="index"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="备注">
            <el-input v-model="editForm.remark"></el-input>
          </el-form-item>
        </el-form>
        <div slot="footer" class="dialog-footer">
          <el-button @click="editVisible = false">取 消</el-button>
          <el-button type="primary" @click="confirmUpdateRecordMingXi">确 定</el-button>
        </div>
      </div>
    </el-dialog>

    <!--添加出入库记录明细-->
    <el-dialog title="添加出库记录明细" :visible.sync="addRecordMingXiVisible" width="40%">
      <div class="addMingXiForm">
        <el-form label-position="right" label-width="100px" :model="addMingXiForm" size="medium">
          <el-form-item label="出库记录">
            <el-select v-model="addMingXiForm.inOutNumber" style="width: 100%" @change="queryInOurOutRecordList">
              <el-option v-for="(value, index) in storeEnum.inOutNumberType" v-if="value.indexOf('OUT') !== -1"  :label="value" :key="index" :value="value"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="物资名称">
            <el-autocomplete style="width: 100%"  class="inline-input" v-model="addMingXiForm.goodNameSuggest" :fetch-suggestions="selectGoodName"
              placeholder="请输入物资名称" @select="queryGoodInfoByName" clearable></el-autocomplete>
          </el-form-item>
          <el-form-item label="单位">
            <el-select v-model="addMingXiForm.goodUnits" style="width: 100%" disabled>
              <el-option v-for="(value, index) in storeEnum.goodUnitMap" :label="value" :key="index" :value="index"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="物资分类">
            <el-select v-model="addMingXiForm.goodType" style="width: 100%" disabled>
              <el-option v-for="(value, index) in storeEnum.goodTypeMap" :label="value" :key="index" :value="index"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="物资规格">
            <el-input v-model="addMingXiForm.goodSize" disabled></el-input>
          </el-form-item>
          <el-form-item label="物资单价">
            <el-input v-model="addMingXiForm.goodValue" disabled></el-input>
          </el-form-item>
          <el-form-item label="所属仓库名称">
            <el-select v-model="addMingXiForm.goodStore" style="width: 100%" disabled>
              <el-option v-for="(value, index) in storeEnum.storeMap" :label="value" :key="index" :value="index"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="出库数量">
            <el-input v-model="addMingXiForm.goodActualNum"></el-input>
          </el-form-item>
          <el-form-item label="备注">
            <el-input v-model="addMingXiForm.remark"></el-input>
          </el-form-item>
        </el-form>
        <div slot="footer" class="dialog-footer">
          <el-button @click="addRecordMingXiVisible = false; addMingXiForm={}">取 消</el-button>
          <el-button type="primary" @click="addRecordMingXi">确 定</el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'stockRecordManagement',
  props:{
    storeEnum:{},
    permissionObj:{
      kuCun:{       //库存管理
        isNull:true,
        kuCunManager:[],
        recordDetailManager:[],
        recordManager:[],
      },
    }
  },
  data(){
    return{
      token: window.sessionStorage.getItem('token'),
      userId: window.sessionStorage.getItem('userID'),
      loading:true,
      page_sizes:[5, 10, 20, 50],
      queryParameter:{
        operateNo: '',
        traceLogId:'',
        goodStore:'',
        goodName:'',
        warehousingType:'OUT',
        inOutNumber:'',
        pageIndex:1,
        pageSize:10,
      },
      addRecordMingXiVisible:false,
      editVisible:false,
      //查询到的出入库记录明细数据
      RecordMingXiData: {
        RecordMingXiList: [],
        total: 0,
      },
      //编辑对话框表单数据
      editForm:{
        operateNo: '',
        traceLogId:'',
        id: '',
        inOutNumber: '',
        goodId: '',
        goodName: '',
        goodNeedNum: '',
        goodActualNum: '',
        goodSize: '',
        goodStore:'',
        goodType: '',
        goodUnits: '',
        goodValue: '',
        status: '',
        remark: '',
      },
      // 添加明细对话框表单数据
      addMingXiForm:{
        operateNo: '',
        traceLogId:'',
        goodId:'',
        goodName:'',
        goodNameSuggest:'',
        goodStore:'',
        inOutNumber:'',
        goodType:'',
        goodUnits:'',
        goodSize:'',
        goodValue:'',
        goodNeedNum:'',
        goodActualNum:'',
        remark:'',
      },
      searchNameList:[],    //添加明细中的输入建议数据
    }
  },
  methods:{
    // 查询出入库记录明细列表
    queryRecordMingXi(){
      // if (this.permissionObj.kuCun.recordDetailManager.indexOf('singleStoreInOrOutList') === -1) return this.$message.error('该用户无此查询权限！')
      this.queryParameter.operateNo = this.userId;
      this.queryParameter.traceLogId = new Date().getTime();
      this.$http.post("store/singleStoreInOrOutList", this.queryParameter,{headers: {'token': this.token}}).then(res=>{
        console.log("明细列表",res)
        if (res.data.errorCode === '403'){
          this.$message.error(res.data.errorMsg);
          this.$router.push('/login')
          return
        }
        this.loading=false
        this.RecordMingXiData.RecordMingXiList = res.data.result.list;
        this.RecordMingXiData.total = res.data.result.total;
      })
    },
    //编辑出入库明细数据回显
    editRecordMingXi(id){
      this.editVisible = true
      this.$http.post('store/singleStoreInOrOutDetail', {id:id, operateNo:this.userId,traceLogId:new Date().getTime()},
        {headers: {'token': this.token}}).then(res=>{
        console.log('编辑出入库明细数据回显', res);
        if (res.data.success !== true) return this.$message.error(res.data.errorMsg)
        this.editForm.id = res.data.result.detailId;
        this.editForm.inOutNumber = res.data.result.inOutNumber;
        this.editForm.goodId = res.data.result.goodId;
        this.editForm.goodName = res.data.result.goodName;
        this.editForm.goodNeedNum = res.data.result.goodNeedNum;
        this.editForm.goodActualNum = res.data.result.goodActualNum;
        this.editForm.goodSize = res.data.result.goodSize;
        this.editForm.goodStore = res.data.result.goodStore;
        this.editForm.goodType = res.data.result.goodType;
        this.editForm.goodUnits = res.data.result.goodUnits;
        this.editForm.goodValue = res.data.result.goodValue;
        this.editForm.status = res.data.result.status;
        this.editForm.remark = res.data.result.remark;
      })
    },
    //确认修改明细
    confirmUpdateRecordMingXi(){
      this.editForm.operateNo = this.userId;
      this.editForm.traceLogId = new Date().getTime();
      this.editForm.goodNeedNum = this.editForm.goodActualNum;   //修改需求后不需要goodNeedNum，在此将其默认值和goodActualNum一样
      this.$http.post('store/singleStoreInOrOutEdit',this.editForm,{headers: {'token': this.token}}).then(res => {
        console.log(res)
        if (res.data.success === true){
          this.$message.success('修改成功！')
          this.editVisible = false
          this.queryRecordMingXi()
        }else {
          this.$message.error(res.data.errorMsg)
        }
      }, error=>{
        this.$message.error(error.response.data.error)
      })
    },
    //删除出入库明细
    deleteRecordMingXi(id){
      console.log(id)
      this.$confirm('此操作将永久删除该记录, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$http.post('store/singleStoreInOrOutDelete',{id:id, operateNo:this.userId,traceLogId:new Date().getTime()},
          {headers: {'token': this.token}}).then(res=>{
          console.log('删除出入库明细success',res)
          if (res.data.success === true){
            this.$message.success('删除成功！')
            this.queryRecordMingXi()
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
    //根据出入库编号查对应的仓库名称this.storeEnum.inOutNumberType[this.addMingXiForm.inOutNumberIndex]}
    queryInOurOutRecordList(){
      this.$http.post("store/queryInOurOutRecordList",{operateNo:this.userId, traceLogId:new Date().getTime(),
        inOutNumber:this.addMingXiForm.inOutNumber},{headers: {'token': this.token}}).then(res=> {
        console.log("对应的仓库名称", res)
        this.addMingXiForm.goodStore = res.data.result.list[0].warehousingBelongStore
      })
      this.createdSearchNameList();
    },
    // 添加出入库明细时物资名称输入建议数据
    createdSearchNameList (){
      this.searchNameList = []
      this.$http.post("store/queryGoodInfoByName",{operateNo:this.userId, traceLogId:new Date().getTime(),
        goodName:this.addMingXiForm.goodNameSuggest,inOutNumber: this.addMingXiForm.inOutNumber,pageSize:9999},{headers: {'token': this.token}}).then(res =>{
          console.log("返回的建议数据", res)
          for(let index in res.data.result.list){
            this.searchNameList.push({"index":index, "value":res.data.result.list[index].goodName + "【" +
                res.data.result.list[index].goodSize + '】',goodId: res.data.result.list[index].goodId, "goodSize":res.data.result.list[index].goodSize,
              "goodUnit":res.data.result.list[index].goodUnit, 'goodType':res.data.result.list[index].goodType,
              'goodValue':res.data.result.list[index].goodValue})
          }
      })
      console.log('建议数据', this.searchNameList)
    },
    // 添加出入库明细时物资名称输入建议
    selectGoodName(queryString, cb) {
      let searchNameList = this.searchNameList
      let results = queryString ? searchNameList.filter(this.createFilter(queryString)) : searchNameList
      // 调用 callback 返回建议列表的数据
      cb(results);
    },
    createFilter(queryString) {
      return (searchNameList) => {
        return (searchNameList.value.toLowerCase().indexOf(queryString.toLowerCase()) === 0);
      };
    },
    //根据物资名称模糊查询物资信息
    queryGoodInfoByName(item){
      console.log('item', item)
      this.addMingXiForm.goodSize = item.goodSize
      this.addMingXiForm.goodType = item.goodType
      this.addMingXiForm.goodUnits = item.goodUnit
      this.addMingXiForm.goodId = item.goodId
      this.addMingXiForm.goodValue = item.goodValue
      this.addMingXiForm.goodName = item.value.split('【')[0]
      console.log(this.addMingXiForm.goodName)
    },
    //添加出入库明细
    addRecordMingXi(){
      this.addMingXiForm.operateNo = this.userId;
      this.addMingXiForm.traceLogId = new Date().getTime();
      this.addMingXiForm.goodNeedNum = this.addMingXiForm.goodActualNum;    //修改需求后不需要goodNeedNum，在些将其默认值和goodActualNum一样
      this.$http.post('store/singleStoreInOrOutAdd',this.addMingXiForm, {headers: {'token': this.token}}).then(res=>{
        console.log(res)
        if (res.data.success === true){
          this.$message.success('添加成功')
          //添加成功将表单置空
          this.addMingXiForm = {}
          this.queryRecordMingXi()
          this.addRecordMingXiVisible = false
        }else {
          this.$message.error(res.data.errorMsg)
        }
      }, error=>{
        this.$message.error(error.response.data.error)
      })
    },
    //清空添加入库明细中的数据
    clearAddEditGoodInfoForm() {
      console.log("clearAddEditGoodInfoForm已执行")
      this.addMingXiForm.goodId = '',
      this.addMingXiForm.goodName = ''
      this.addMingXiForm.goodStore = ''
      this.addMingXiForm.inOutNumber = ''
      this.addMingXiForm.goodType = ''
      this.addMingXiForm.goodUnits = ''
      this.addMingXiForm.goodSize = ''
      this.addMingXiForm.goodValue = ''
      this.addMingXiForm.goodNeedNum = ''
      this.addMingXiForm.goodActualNum = ''
      this.addMingXiForm.remark = ''
    },
    //清空下拉选择
    setValueNull(){
      this.queryParameter.goodStore = ''
    },
    //改变分页大小
    changePageSize(val){
      this.queryParameter.pageSize = val
      console.log(this.queryParameter.pageSize)
      this.queryRecordMingXi()
    },
    //跳转页面
    changeCurrent(val){
      this.queryParameter.pageIndex = val
      this.queryRecordMingXi()
    },
    //上一页
    prevPage(){
      this.queryParameter.pageIndex -= 1
      this.queryRecordMingXi()
    },
    //下一页
    nextPage(){
      this.queryParameter.pageIndex += 1
      this.queryRecordMingXi()
    }
  },
  created () {
    this.queryRecordMingXi()
  }
}
</script>

<style scoped>
.editMingXiForm .addMingXiForm{
  height: 600px;
  overflow: auto;
}
</style>
