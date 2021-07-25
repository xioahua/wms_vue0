<template>
  <div>
    <!--    面包屑导航-->
    <el-breadcrumb separator-class="el-icon-arrow-right">
      <el-breadcrumb-item :to="{ path: '/home' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>出入库审批</el-breadcrumb-item>
      <el-breadcrumb-item>审批处理</el-breadcrumb-item>
    </el-breadcrumb>
    <!--卡片视图-->
    <el-card class="box-card" style="margin-top: 15px">
      <el-row :gutter="10">
        <el-col :span="2">
          <el-select v-model="queryParameter.recordStatus" clearable>
            <el-option v-for="(value, index) in recordStatus" :label="value" :key="index" :value="index"></el-option>
          </el-select>
        </el-col>
        <el-col :span="2">
          <el-select v-model="queryParameter.projectType" @change="getStoreEnumByStoreAndGoodType('search_storeMap')" clearable>
            <el-option v-for="(value, index) in storeEnum.projectType" :label="value" :key="index" :value="index"></el-option>
          </el-select>
        </el-col>
        <el-col :span="2">
          <el-select v-model="queryParameter.warehousingBelongStore" clearable>
            <el-option v-for="(value, index) in storeMap" :label="value" :key="index" :value="index"></el-option>
          </el-select>
        </el-col>
        <el-col :span="2">
          <el-select v-model="queryParameter.warehousingType" clearable>
            <el-option v-for="(value, index) in warehousingType" :label="value" :key="index" :value="index"></el-option>
          </el-select>
        </el-col>
        <el-col :span="5">
          <el-date-picker style="width: 95%" v-model="searchDateRange" :editable="false" type="daterange" value-format="yyyy-MM-dd"
                          range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期">
          </el-date-picker>
        </el-col>
        <el-col :span="2"><el-button icon="el-icon-search" @click="queryInOurOutRecord" type="primary" plain>搜索</el-button></el-col>
      </el-row>
      <el-row>
        <el-col>
          <el-table :data="InOurOutRecordData.InOurOutRecordList" style="width: 100%" stripe border v-loading="loading"
                    :default-sort = "{prop: 'id', order: 'descending'}">
            <el-table-column prop="id" label="记录ID" sortable></el-table-column>
            <el-table-column prop="inOutNumber" label="出入库订单编号" sortable width="170px"></el-table-column>
            <el-table-column prop="warehousingType" label="出入库类型" sortable></el-table-column>
            <el-table-column prop="warehousingBelongStoreName" label="所属仓库" sortable></el-table-column>
            <el-table-column prop="natureDesc" label="出入库单性质"></el-table-column>
            <el-table-column prop="receiveDepartment" label="领料部门" sortable></el-table-column>
            <el-table-column prop="functionUse" label="用途" sortable></el-table-column>
            <el-table-column prop="createdAt" label="创建时间" sortable></el-table-column>
            <el-table-column prop="recordStatus" label="记录状态" sortable></el-table-column>
            <el-table-column prop="remark" label="备注"></el-table-column>
            <el-table-column label="操作" width="215px">
              <template slot-scope="scope">
                <el-button type="info" size="small" icon="el-icon-edit" @click="agreeApprove(scope.row.id)"
                           v-if="permissionObj.approve.approveManager.indexOf('agreeAndRejectApprove') > -1"
                           v-show="scope.row.recordStatus === '审批中'">同意</el-button>
                <el-button type="primary" size="small" icon="el-icon-question" @click="searchRecordMingXi(scope.row.inOutNumber)"
                           v-if="permissionObj.inManager.inRecordManager.indexOf('queryInOurOutRecordDetail') > -1">明细</el-button>
                <el-button type="danger" size="small" icon="el-icon-delete" @click="rejectApprove(scope.row.id)"
                           v-if="permissionObj.approve.approveManager.indexOf('agreeAndRejectApprove') > -1"
                           v-show="scope.row.recordStatus === '审批中'">拒绝</el-button>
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
            :total="InOurOutRecordData.total"
            @size-change="changePageSize"
            @current-change = 'changeCurrent'
            @prev-click="prevPage"
            @next-click="nextPage"
            layout="total, sizes, prev, pager, next, jumper">
          </el-pagination>
        </el-col>
      </el-row>
    </el-card>
    <!--查看记录明细-->
    <el-dialog title="记录明细" :visible.sync="mingXiVisible" width="60%">
      <el-table :data="recordMingXiList" stripe border :default-sort = "{prop: 'id', order: 'descending'}" height="630px">
        <el-table-column prop="inOutNumber" label="入库编号" v-if="in_out_type === 'IN'"></el-table-column>
        <el-table-column prop="inOutNumber" label="出库编号" v-else></el-table-column>
        <el-table-column prop="detailId" label="明细ID" sortable></el-table-column>
        <el-table-column prop="goodType" label="物资分类" sortable></el-table-column>
        <el-table-column prop="goodName" label="物资名称" sortable></el-table-column>
        <el-table-column prop="goodUnits" label="物资单位"></el-table-column>
        <el-table-column prop="goodSize" label="规格"></el-table-column>
        <el-table-column prop="goodValue" label="单价" sortable></el-table-column>
        <el-table-column prop="goodStoreName" label="入库仓库" sortable v-if="in_out_type === 'IN'"></el-table-column>
        <el-table-column prop="goodStoreName" label="出库仓库" sortable v-else></el-table-column>
        <el-table-column prop="goodActualNum" label="入库数量" sortable v-if="in_out_type === 'IN'"></el-table-column>
        <el-table-column prop="goodActualNum" label="出库数量" sortable v-else></el-table-column>
        <el-table-column prop="remark" label="备注"></el-table-column>
        <el-table-column prop="createdBy" label="创建人"></el-table-column>
        <el-table-column prop="createdAt" label="创建时间"></el-table-column>
      </el-table>
      <!--分页-->
      <el-pagination
        :page-sizes="page_sizes"
        :page-size="showRecordMingXi.pageSize"
        :total="recordMingXiList_total"
        @size-change="change_Dialog_PageSize"
        @current-change = 'change_Dialog_Current'
        @prev-click="prev_Dialog_Page"
        @next-click="next_Dialog_Page"
        layout="total, sizes, prev, pager, next, jumper">
      </el-pagination>
    </el-dialog>

  </div>
</template>

<script>
export default {
  name: 'Approve',
  props:{
    storeEnum:{},
    permissionObj:{
      approve:{
        isNull:true,
        approveManager:[],
      }
    }
  },
  data(){
    return{
      userId: window.sessionStorage.getItem('userID'),
      token: window.sessionStorage.getItem('token'),
      page_sizes:[5, 10, 20, 50],
      searchDateRange:'',     //搜索时间范围
      queryParameter:{
        operateNo: '',
        traceLogId:'',
        warehousingBelongStore:'',  //所属仓库
        projectType:'',         //项目
        warehousingType:'',     //出入库类型
        recordStatus:'APPROVE_ING',     //点击审批后，默认查询待审批记录
        beginDate:"",
        endDate:"",
        pageIndex:1,
        pageSize:10,
      },
      loading:true,
      InOurOutRecordData:{    //出入库记录数据
        InOurOutRecordList:[],
        total:0,
      },
      mingXiVisible:false,
      recordMingXiList:[],    //记录明细
      in_out_type:'',      //某条记录明细出入库状态
      recordMingXiList_total:0,    //记录明细总数
      //显示出入库记录明细中参数对象
      showRecordMingXi:{
        operateNo:'',
        traceLogId:'',
        inOutNumber:'',
        pageIndex:1,
        pageSize:10,
      },
      currentRow:{
        id:'',
        inOutNumber:'',
        warehousingType:''
      },
      storeMap:{},  //库存查询页面专用仓库列表下拉
      warehousingType:'',  //审批处理中的出入库类型下拉
      recordStatus:{
        APPROVE_ING: "待审批",
        FAIL: "已拒绝",
        SUCCESS: "已同意",
      }       //审批处理中的记录状态下拉
    }
  },
  methods:{
    queryInOurOutRecord(){		// 查询待审批记录列表
      this.queryParameter.operateNo = this.userId;
      this.queryParameter.traceLogId = new Date().getTime();
      console.log('搜索时间范围', this.searchDateRange)
      if (this.searchDateRange !== null) {      //date-picker没有对应的clear方法，为null的时候给一个默认值。
        this.queryParameter.beginDate = this.searchDateRange[0]
        this.queryParameter.endDate = this.searchDateRange[1]
      } else {
        this.queryParameter.beginDate = null
        this.queryParameter.endDate = null
      }
      console.log("查询待审批记录列表queryParameter", this.queryParameter)
      this.$http.post("/store/queryApproveRecord", this.queryParameter,{headers: {'token': this.token}}).then(res=>{
        console.log("待审批记录列表",res)
        if (res.data.errorCode === '403'){
          this.$message.error(res.data.errorMsg);
          this.$router.push('/login')
          return
        }
        this.loading=false
        this.InOurOutRecordData.InOurOutRecordList = res.data.result.list;
        this.InOurOutRecordData.total = res.data.result.total;
        this.currentRow.id=''
      })
    },
    //同意审批通过
    agreeApprove(id){
      console.log(id)
      this.$confirm('是否同意该条出入库记录?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$http.post("/store/agreeAndRejectApprove", {id: id, operateNo: this.userId, operation: "YES", traceLogId:new Date().getTime()},
          {headers: {'token': this.token}}).then(res =>{
          console.log("同意审批通过",res)
          if (res.data.result){
            this.$message.success("审批通过！")
            this.queryInOurOutRecord();
            this.$emit('queryInOurOutRecord')
          }else {
            this.$message.error(res.data.errorMsg)
          }
        })
      }).catch(() => {});
    },
    //拒绝审批通过
    rejectApprove(id){
      this.$prompt('请输入拒绝原因', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputPattern:  /\S/,
        inputErrorMessage: '拒绝原因不能为空！'
      }).then(({ value }) => {        //value保存拒绝原因
        this.$http.post("/store/agreeAndRejectApprove", {id: id, operateNo: this.userId, operation: "NO",
            traceLogId:new Date().getTime(), remark: value},{headers: {'token': this.token}}).then(res =>{
          console.log("拒绝审批通过",res)
          if (res.data.result){
            this.$message.success("已拒绝审批通过！")
            this.queryInOurOutRecord();
            this.$emit('queryInOurOutRecord')
          }else {
            this.$message.error(res.data.errorMsg)
          }
        })
      }).catch(() => {});
    },
    //显示出入库记录明细
    searchRecordMingXi(searchInOutNumber){
      console.log("出入库记录明细",searchInOutNumber)
      this.mingXiVisible = true;
      this.showRecordMingXi.inOutNumber = searchInOutNumber;
      this.showRecordMingXi.operateNo = this.userId;
      this.showRecordMingXi.traceLogId = new Date().getTime();
      this.$http.post('store/singleStoreInOrOutList', this.showRecordMingXi,{headers: {'token': this.token}}).then(res =>{
        console.log("记录明细", res);
        this.recordMingXiList = res.data.result.list
        if (this.recordMingXiList[0].inOutNumber.indexOf('IN') > -1)
          this.in_out_type = "IN"
        else
          this.in_out_type = "OUT"
        this.recordMingXiList_total = res.data.result.total
      })
    },
    //库存查询项目部、仓库、物资类型下拉联动
    getStoreEnumByStoreAndGoodType(event){
      let storeMap = ''
      //该if-else用于在重新选择时清空下面所有级别的值
      if(event === 'search_storeMap'){
        this.queryParameter.warehousingBelongStore = ''
      }else {
        storeMap = this.queryParameter.warehousingBelongStore
      }
      this.$http.post("/enums/storeEnumKucun",{operateNo: this.userId, traceLogId:new Date().getTime(),
          projectName: this.queryParameter.projectType, storeKey: storeMap},
        {headers: {'token': this.token}}).then(res=>{
        console.log("库存查询模块单独枚举", res)
        if (res.data.errorCode === '403'){
          this.$message.error(res.data.errorMsg);
          return
        }
        this.storeMap = res.data.result.storeMap;
        this.warehousingType = res.data.result.warehousingType
      });
    },
    //改变分页大小
    changePageSize(val){
      this.queryParameter.pageSize = val
      console.log(this.queryParameter.pageSize)
      this.queryInOurOutRecord()
    },
    //跳转页面
    changeCurrent(val){
      this.queryParameter.pageIndex = val
      this.queryInOurOutRecord()
    },
    //上一页
    prevPage(){
      this.queryParameter.pageIndex -= 1
      this.queryInOurOutRecord()
    },
    //下一页
    nextPage(){
      this.queryParameter.pageIndex += 1
      this.queryInOurOutRecord()
    },
    //下面是显示记录明细中的分页方法
    //改变分页大小
    change_Dialog_PageSize(val){
      this.showRecordMingXi.pageSize = val
      this.searchRecordMingXi(this.showRecordMingXi.inOutNumber)
    },
    //跳转页面
    change_Dialog_Current(val){
      this.showRecordMingXi.pageIndex = val
      this.searchRecordMingXi(this.showRecordMingXi.inOutNumber)
    },
    //上一页
    prev_Dialog_Page(){
      this.showRecordMingXi.pageIndex -= 1
      this.searchRecordMingXi(this.showRecordMingXi.inOutNumber)
    },
    //下一页
    next_Dialog_Page(){
      this.showRecordMingXi.pageIndex += 1
      this.searchRecordMingXi(this.showRecordMingXi.inOutNumber)
    }

  },
  created () {
    this.queryInOurOutRecord();
    console.log('permissionObj',this.permissionObj)
    console.log("baseURL+++++",this.$http.defaults.baseURL)
  }
}
</script>

<style scoped>
.el-button {
  padding-left: 9px !important;
  padding-right: 9px !important;
  margin-left: 0 !important;
}
</style>
