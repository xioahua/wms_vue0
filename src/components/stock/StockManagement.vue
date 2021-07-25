<template>
  <div>
    <!--    面包屑导航-->
    <el-breadcrumb separator-class="el-icon-arrow-right">
        <el-breadcrumb-item :to="{ path: '/home' }">首页</el-breadcrumb-item>
        <el-breadcrumb-item>库存管理</el-breadcrumb-item>
        <el-breadcrumb-item>库存查询</el-breadcrumb-item>
    </el-breadcrumb>
    <!--    卡片视图-->
    <el-card class="box-card" style="margin-top: 15px">
      <el-row :gutter="10">
        <el-col :span="2">
          <el-select v-model="queryStoreKucun.projectType" @change="getStoreEnumByStoreAndGoodType('search_storeMap')" clearable
                     @clear="setValueNull('projectType')">
            <el-option v-for="(value, index) in projectType" :label="value" :key="index" :value="index"></el-option>
          </el-select>
        </el-col>
        <el-col :span="2">
          <el-select v-model="queryStoreKucun.storeMap" @change="getStoreEnumByStoreAndGoodType('search_goodType')" clearable
                     @clear="setValueNull('storeMap')">
            <el-option v-for="(value, index) in storeMap" :label="value" :key="index" :value="index"></el-option>
          </el-select>
        </el-col>
        <el-col :span="2">
          <el-select v-model="queryStoreKucun.goodType" clearable @clear="setValueNull('goodType')">
            <el-option v-for="(value, index) in goodTypeMap" :label="value" :key="index" :value="index"></el-option>
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-input v-model="queryStoreKucun.goodName" placeholder="请输入物资名称" clearable>
          </el-input>
        </el-col>
        <el-col :span="2"><el-button icon="el-icon-search" @click="getReo" type="primary" plain>搜索</el-button></el-col>
        <el-col :span="2"><el-button type="success" icon="el-icon-bottom-right" plain @click="exportStockInfo">库存导出</el-button></el-col>
      </el-row>
      <el-row>
        <el-col>
          <el-table :data="stockData.stockList" style="width: 100%" stripe border v-loading="loading" :default-sort = "{prop: 'goodId', order: 'descending'}">
            <el-table-column prop="goodId" label="物资ID" sortable></el-table-column>
            <el-table-column prop="goodType" label="分类" sortable></el-table-column>
            <el-table-column prop="goodName" label="物资名称" sortable></el-table-column>
            <el-table-column prop="goodSize" label="规格" sortable></el-table-column>
            <el-table-column prop="goodUnits" label="单位" sortable></el-table-column>
            <el-table-column prop="goodValue" label="单价/元" sortable></el-table-column>
            <el-table-column prop="goodNum" label="剩余库存" sortable></el-table-column>
            <el-table-column prop="goodAsset" label="物资总价值" sortable></el-table-column>
            <el-table-column prop="goodBelongStore" label="所属仓库" sortable></el-table-column>
            <el-table-column prop="remark" label="备注" sortable></el-table-column>
          </el-table>
        </el-col>
      </el-row>
      <el-row>
        <el-col>
          <el-pagination
            :page-sizes="page_sizes"
            :page-size="queryStoreKucun.pageSize"
            :total="stockData.total"
            @size-change="changePageSize"
            @current-change = 'changeCurrent'
            @prev-click="prevPage"
            @next-click="nextPage"
            layout="total, sizes, prev, pager, next, jumper">
          </el-pagination>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script>
export default {
  name: 'StockManagement',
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
      page_sizes:[5, 10, 20, 50],
      queryStoreKucun:{
        operateNo: '',
        traceLogId:'',
        goodName:'',
        goodType:'',
        storeMap:'',
        projectType:'',
        pageIndex:1,
        pageSize:10,
      },
      projectType:{}, //库存查询页面专用项目部下拉
      storeMap:{},  //库存查询页面专用仓库列表下拉
      goodTypeMap:{},//库存查询页面专用物资类型下拉
      loading:true,
      stockData:{
        stockList:[],
        total:0,
      }
    }
  },
  methods:{
    //库存查询项目部、仓库、物资类型下拉联动
    getStoreEnumByStoreAndGoodType(event){
      let storeMap = ''
      //该if-else用于在重新选择时清空下面所有级别的值
      if(event === 'search_storeMap'){
        this.queryStoreKucun.storeMap = ''
        this.queryStoreKucun.goodType = ''
      }else if (event === 'search_goodType'){
        this.queryStoreKucun.goodType = ''
      }else {
        storeMap = this.queryStoreKucun.storeMap
      }
      this.$http.post("/enums/storeEnumKucun",{operateNo: this.userId, traceLogId:new Date().getTime(),
          projectName: this.queryStoreKucun.projectType,storeKey: storeMap},
        {headers: {'token': this.token}}).then(res=>{
        console.log("库存查询模块单独枚举", res)
        if (res.data.errorCode === '403'){
          this.$message.error(res.data.errorMsg);
          return
        }
        this.projectType = res.data.result.projectType;
        this.storeMap = res.data.result.storeMap;
        this.goodTypeMap = res.data.result.goodTypeMap;
        console.log("storeMap", this.storeMap)
      });
    },
    getReo(){		//获取仓库中库存信息
      // if (this.permissionObj.kuCun.kuCunManager.indexOf('queryStoreKucunList') === -1) return this.$message.error('该用户无此查询权限！')
      this.queryStoreKucun.operateNo = this.userId;
      this.queryStoreKucun.traceLogId = new Date().getTime();
      this.$http.post("store/queryStoreKucunList", this.queryStoreKucun,{headers: {'token': this.token}}).then(res=>{
        console.log("仓库中物资信息",res)
        if (res.data.errorCode === '403'){
          this.$message.error(res.data.errorMsg);
          return
        }
        this.loading=false
        this.stockData.stockList = res.data.result.list;
        this.stockData.total = res.data.result.total;
      })
    },
    exportStockInfo(){
      this.queryStoreKucun.operateNo = this.userId;
      this.queryStoreKucun.traceLogId = new Date().getTime();
      this.$confirm('是否导出所有库存信息?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type:'info'
      }).then(() => {
        this.$http.post('/commons/fileSource/exportStockInfo',this.queryStoreKucun,{headers: {'token': this.token},
          responseType:'blob'}).then(res =>{
          console.log("导出库存信息",res);
          if (res.status === 200){
            const a = document.createElement('a');
            document.body.appendChild(a);
            a.href = window.URL.createObjectURL(res.data);
            a.download = '导出库存信息.xls';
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
    //清空下拉选择
    setValueNull(value){
      if (value === 'projectType'){
        this.queryStoreKucun.projectType = ''
        this.queryStoreKucun.storeMap = ''
        this.queryStoreKucun.goodType = ''
      }else if (value === 'storeMap'){
        this.queryStoreKucun.storeMap = ''
        this.queryStoreKucun.goodType = ''
      }else if (value === 'goodType'){
        this.queryStoreKucun.goodType = ''
      }
    },
    changePageSize(val){      //改变分页大小
      this.queryStoreKucun.pageSize = val
      this.getReo()
    },
    changeCurrent(val){     //跳转页面
      this.queryStoreKucun.pageIndex = val
      this.getReo()
    },
    prevPage(){           //上一页
      this.queryStoreKucun.pageIndex -= 1
      this.getReo()
    },
    nextPage(){           //下一页
      this.queryStoreKucun.pageIndex += 1
      this.getReo()
    }
  },
  created () {
    this.getReo();
    this.getStoreEnumByStoreAndGoodType();
    console.log("出入库记录中permissionObj.kuCun.kuCunManager",this.permissionObj)
  }
}
</script>

<style scoped>

</style>
