<template>
  <div>
    <!--    面包屑导航-->
    <el-breadcrumb separator-class="el-icon-arrow-right">
      <el-breadcrumb-item :to="{ path: '/home' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>入库管理</el-breadcrumb-item>
      <el-breadcrumb-item>入库记录</el-breadcrumb-item>
    </el-breadcrumb>
    <!--卡片视图-->
    <el-card class="box-card" style="margin-top: 15px">
      <el-row :gutter="10">
        <el-col :span="2">
          <el-select v-model="queryParameter.projectType" @change="getStoreEnumByStoreAndGoodType('search_storeMap')"
                     clearable
                     @clear="setValueNull('projectType')">
            <el-option v-for="(value, index) in storeEnum.projectType" :label="value" :key="index"
                       :value="index"></el-option>
          </el-select>
        </el-col>
        <el-col :span="2">
          <el-select v-model="queryParameter.warehousingBelongStore" clearable
                     @clear="setValueNull('warehousingBelongStore')">
            <el-option v-for="(value, index) in storeMap" :label="value" :key="index" :value="index"></el-option>
          </el-select>
        </el-col>
        <el-col :span="2">
          <el-select v-model="queryParameter.recordStatus" clearable @clear="setValueNull('recordStatus')">
            <el-option v-for="(value, index) in storeEnum.recordStatus" :label="value" :key="index"
                       :value="index"></el-option>
          </el-select>
        </el-col>
        <el-col :span="3">
          <el-input v-model="queryParameter.inOutNumber" placeholder="入库订单编号" clearable>
          </el-input>
        </el-col>
        <el-col :span="5">
          <el-date-picker style="width: 95%" v-model="searchDateRange" :editable="false" type="daterange"
                          value-format="yyyy-MM-dd"
                          range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期">
          </el-date-picker>
        </el-col>
        <el-col :span="2">
          <el-button icon="el-icon-search" @click="queryInOurOutRecord" type="primary" plain>搜索</el-button>
        </el-col>
      </el-row>
      <el-row :gutter="10" style="margin-top: 15px">
        <el-col :span="2">
          <el-button type="info" icon="el-icon-plus" size="small" plain
                     @click="addRecordVisible = true; clearAddEditGoodInfoForm()"
                     v-if="permissionObj.inManager.inRecordManager.indexOf('addInOrOutRecord') > -1">添加入库记录
          </el-button>
        </el-col>
        <el-col :span="2">
          <el-button type="warning" icon="el-icon-top-right" size="small" plain @click="importMingXi"
                     v-if="permissionObj.inManager.inRecordManager.indexOf('importStoreIn') > -1">导入记录明细
          </el-button>
        </el-col>
        <el-col :span="2">
          <el-button type="success" icon="el-icon-bottom-right" size="small" plain @click="exportRecordMingXi">导出记录明细
          </el-button>
        </el-col>
        <el-col :span="1.5">
          <el-button type="warning" icon="el-icon-check" size="small" plain @click="startApprove"
                     v-if="permissionObj.inManager.inRecordManager.indexOf('startApprove') > -1">提交审批
          </el-button>
        </el-col>
      </el-row>
      <el-row>
        <el-col>
          <el-table :data="InOurOutRecordData.InOurOutRecordList" style="width: 100%" stripe border v-loading="loading"
                    :default-sort="{prop: 'id', order: 'descending'}">
            <el-table-column width="55px" label="选择">    <!-- 第一列单选框-->
              <template slot-scope="scope">
                <el-radio v-model="currentRow" :label="scope.row">{{ '' }}</el-radio>
              </template>
            </el-table-column>
            <el-table-column prop="id" label="记录ID" sortable></el-table-column>
            <el-table-column prop="inOutNumber" label="入库订单编号" sortable width="170px"></el-table-column>
            <!--            <el-table-column prop="warehousingType" label="出入库类型" sortable></el-table-column>-->
            <el-table-column prop="warehousingBelongStoreName" label="所属仓库" sortable></el-table-column>
            <el-table-column prop="inNatureDesc" label="入库单性质" sortable></el-table-column>
            <!--            <el-table-column prop="receiveDepartment" label="领料部门" sortable></el-table-column>-->
            <el-table-column prop="functionUse" label="用途" sortable></el-table-column>
            <el-table-column prop="createdAt" label="创建时间" sortable></el-table-column>
            <el-table-column prop="recordStatus" label="记录状态" sortable></el-table-column>
            <el-table-column prop="remark" label="备注"></el-table-column>
            <el-table-column label="操作" width="215px">
              <template slot-scope="scope">
                <el-button type="info" size="small" icon="el-icon-edit" @click="editRecord(scope.row.id)"
                           v-if="permissionObj.inManager.inRecordManager.indexOf('editInOrOutRecord') > -1"
                           v-show="['进行中', '初始化'].indexOf(scope.row.recordStatus) > -1">编辑
                </el-button>
                <el-button type="primary" size="small" icon="el-icon-question"
                           @click="searchRecordMingXi(scope.row.inOutNumber)"
                           v-if="permissionObj.inManager.inRecordManager.indexOf('queryInOurOutRecordDetail') > -1">明细
                </el-button>
                <el-button type="danger" size="small" icon="el-icon-delete" @click="deleteRecord(scope.row.id)"
                           v-if="permissionObj.inManager.inRecordManager.indexOf('delInOrOutRecord') > -1"
                           v-show="['进行中', '初始化'].indexOf(scope.row.recordStatus) > -1">删除
                </el-button>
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
            @current-change='changeCurrent'
            @prev-click="prevPage"
            @next-click="nextPage"
            layout="total, sizes, prev, pager, next, jumper">
          </el-pagination>
        </el-col>
      </el-row>
    </el-card>
    <!--编辑出入库记录对话框-->
    <el-dialog title="编辑入库记录" :visible.sync="editVisible" width="40%">
      <el-form label-position="right" label-width="90px" :model="editForm" size="medium">
        <el-form-item label="记录ID">
          <el-input v-model="editForm.id" disabled></el-input>
        </el-form-item>
        <el-form-item label="入库编号">
          <el-input v-model="editForm.inOutNumber" disabled></el-input>
        </el-form-item>
        <el-form-item label="所属仓库">
          <el-select v-model="editForm.warehousingBelongStore" style="width: 100%" disabled>
            <el-option v-for="(value, index) in storeEnum.storeMap" :label="value" :key="index"
                       :value="index"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="入库单性质" v-show="editForm.warehousingType === 'IN'">
          <el-select v-model="editForm.inNature" style="width: 100%" disabled>
            <el-option v-for="(value, index) in storeEnum.inNature" :label="value" :key="index"
                       :value="index"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="领料部门" v-show="editForm.warehousingType === 'OUT'">
          <el-input v-model="editForm.receiveDepartment" disabled></el-input>
        </el-form-item>
        <el-form-item label="用途">
          <el-input v-model="editForm.functionUse" disabled></el-input>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="editForm.recordStatus" style="width: 100%">
            <el-option v-for="(value, index) in storeEnum.recordStatus" :label="value" :key="index" :disabled="index !== 'FAIL'"
                       :value="index"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="editForm.remark"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="editVisible = false">取 消</el-button>
        <el-button type="primary" @click="confirmUpdateStockRecord">确 定</el-button>
      </div>
    </el-dialog>
    <!--查看记录明细-->
    <el-dialog title="记录明细" :visible.sync="mingXiVisible" width="65%">
      <el-table :data="recordMingXiList" stripe border :default-sort="{prop: 'id', order: 'descending'}" height="630px">
        <el-table-column prop="inOutNumber" label="入库订单编号"></el-table-column>
        <el-table-column prop="detailId" label="明细ID" sortable></el-table-column>
        <el-table-column prop="goodType" label="物资分类" sortable></el-table-column>
        <el-table-column prop="goodName" label="物资名称" sortable></el-table-column>
        <el-table-column prop="goodUnits" label="物资单位"></el-table-column>
        <el-table-column prop="goodSize" label="规格"></el-table-column>
        <el-table-column prop="goodValue" label="单价" sortable></el-table-column>
        <el-table-column prop="status" label="记录状态" sortable></el-table-column>
        <el-table-column prop="goodStoreName" label="入库仓库" sortable></el-table-column>
        <el-table-column prop="goodActualNum" label="入库数量" sortable></el-table-column>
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
        @current-change='change_Dialog_Current'
        @prev-click="prev_Dialog_Page"
        @next-click="next_Dialog_Page"
        layout="total, sizes, prev, pager, next, jumper">
      </el-pagination>
    </el-dialog>
    <!--添加出入库记录-->
    <el-dialog title="添加入库记录" :visible.sync="addRecordVisible" width="40%">
      <el-form label-position="right" label-width="90px" :model="addRecordForm" size="medium">
        <el-form-item label="入库类型">
          <el-select v-model="addRecordForm.warehousingType" style="width: 100%" disabled>
            <el-option label="入库" value="IN"></el-option>
            <el-option label="出库" value="OUT"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="所属仓库">
          <el-select v-model="addRecordForm.warehousingBelongStore" style="width: 100%">
            <el-option v-for="(value, index) in storeEnum.storeMap" :label="value" :key="index"
                       :value="index"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="入库单性质" v-show="addRecordForm.warehousingType === 'IN'">
          <el-select v-model="addRecordForm.inNature" style="width: 100%">
            <el-option v-for="(value, index) in storeEnum.inNature" :label="value" :key="index"
                       :value="index"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="领料部门" v-show="addRecordForm.warehousingType === 'OUT'">
          <el-input type="text" v-model="addRecordForm.receiveDepartment"></el-input>
        </el-form-item>
        <el-form-item label="用途">
          <el-input v-model="addRecordForm.functionUse"></el-input>
        </el-form-item>
        <el-form-item label="备注">
          <el-input type="textarea" v-model="addRecordForm.remark"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="addRecordVisible = false">取 消</el-button>
        <el-button type="primary" @click="addRecord">确 定</el-button>
      </div>
    </el-dialog>
    <!--导入记录明细-->
    <el-dialog :title="'向'+ currentRow.inOutNumber+'记录导入明细'" :visible.sync="importMingXiVisible" width="60%">
      <el-steps :active="2" align-center>
        <el-step title="下载入库模板并填写" icon="el-icon-edit">
          <template slot="description">
            <el-button type="info" size="small" plain v-show="currentRow.warehousingType==='入库'">
              <a :href=" this.$http.defaults.baseURL + 'commons/fileSource/downInDetail?token=' +
                  this.token +'&inOutNumber='+currentRow.inOutNumber + '&isInit=false'">入库模板</a>
            </el-button>
            <el-button type="info" size="small" plain v-show="currentRow.warehousingType==='入库'">
              <a :href=" this.$http.defaults.baseURL + 'commons/fileSource/downInDetail?token=' +
                  this.token +'&inOutNumber='+currentRow.inOutNumber + '&isInit=true'">入库初始化模板</a>
            </el-button>
          </template>
        </el-step>
        <el-step title="上传填写好的模板" icon="el-icon-upload">
          <template slot="description">
            <el-upload ref="uploadFile" class="upload-demo"
                       :action="this.$http.defaults.baseURL + 'store/importStoreIn'" :headers="{'token': this.token}"
                       :auto-upload="false" :on-success="uploadSuccess" :on-error="uploadError"
                       :data="{inOutNumber:this.currentRow.inOutNumber,operateNo:userId}" :limit="1">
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
  name: 'addRecord',
  props: {
    storeEnum: {},
    permissionObj: {
      kuCun: {       //库存管理
        isNull: true,
        kuCunManager: [],
        recordDetailManager: [],
        recordManager: [],
      },
    }
  },
  data () {
    return {
      userId: window.sessionStorage.getItem('userID'),
      token: window.sessionStorage.getItem('token'),
      page_sizes: [5, 10, 20, 50],
      searchDateRange: '',     //搜索时间范围
      queryParameter: {
        operateNo: '',
        traceLogId: '',
        warehousingBelongStore: '',  //所属仓库
        projectType: '',         //项目
        warehousingType: 'IN',     //仓库类型
        recordStatus: '',
        inOutNumber:'',
        beginDate: '',
        endDate: '',
        pageIndex: 1,
        pageSize: 10,
      },
      loading: true,
      InOurOutRecordData: {    //出入库记录数据
        InOurOutRecordList: [],
        total: 0,
      },
      editVisible: false,      //是否显示编辑对话框
      mingXiVisible: false,
      addRecordVisible: false,
      importMingXiVisible: false,
      editForm: {            //编辑对话框表单数据
        operateNo: '',
        traceLogId: '',
        id: '',
        inOutNumber: '',
        functionUse: '',
        receiveDepartment: '',
        remark: '',
        inNature: '',
        warehousingBelongStore: '',
        warehousingType: '',
        recordStatus: ''
      },
      recordMingXiList: [],    //记录明细
      recordMingXiList_total: 0,    //记录明细总数
      //显示出入库记录明细中参数对象
      showRecordMingXi: {
        operateNo: '',
        traceLogId: '',
        inOutNumber: '',
        pageIndex: 1,
        pageSize: 10,
      },
      addRecordForm: {
        operateNo: '',
        traceLogId: '',
        functionUse: '',
        warehousingBelongStore: '',
        inNature: '',
        warehousingType: 'IN',
        receiveDepartment: '',
        remark: '',
      },
      currentRow: {
        id: '',
        inOutNumber: '',
        warehousingType: ''
      },
      importMingXiForm: {},
      storeMap: {},  //库存查询页面专用仓库列表下拉
    }
  },
  methods: {
    queryInOurOutRecord () {		// 查询出入库记录列表
      this.queryParameter.operateNo = this.userId
      this.queryParameter.traceLogId = new Date().getTime()
      console.log('搜索时间范围', this.searchDateRange)
      if (this.searchDateRange !== null) {
        this.queryParameter.beginDate = this.searchDateRange[0]
        this.queryParameter.endDate = this.searchDateRange[1]
      } else {
        this.queryParameter.beginDate = null
        this.queryParameter.endDate = null
      }
      console.log(this.queryParameter)
      this.$http.post('store/queryInOurOutRecordList', this.queryParameter, { headers: { 'token': this.token } }).then(res => {
        console.log('出入库记录列表', res)
        if (res.data.errorCode === '403') {
          this.$message.error(res.data.errorMsg)
          this.$router.push('/login')
          return
        }
        this.loading = false
        this.InOurOutRecordData.InOurOutRecordList = res.data.result.list
        this.InOurOutRecordData.total = res.data.result.total
        this.currentRow.id = ''
      })
    },
    //编辑出入库记录
    editRecord (id) {
      this.editVisible = true
      this.$http.post('store/queryInOurOutRecordDetail', {
          id: id,
          operateNo: this.userId,
          traceLogId: new Date().getTime()
        },
        { headers: { 'token': this.token } }).then(res => {
        console.log('编辑出入库记录', res)
        if (res.status !== 200) return
        this.editForm.id = res.data.result.id
        this.editForm.inOutNumber = res.data.result.inOutNumber
        this.editForm.functionUse = res.data.result.functionUse
        this.editForm.receiveDepartment = res.data.result.receiveDepartment
        this.editForm.remark = res.data.result.remark
        this.editForm.inNature = res.data.result.inNature
        this.editForm.warehousingBelongStore = res.data.result.warehousingBelongStore
        this.editForm.warehousingType = res.data.result.warehousingType
        this.editForm.recordStatus = res.data.result.recordStatus
      })
    },
    //编辑对话框中确认修改
    confirmUpdateStockRecord () {
      this.editForm.operateNo = this.userId
      this.editForm.traceLogId = new Date().getTime()
      this.$http.post('store/editInOrOutRecord', this.editForm, { headers: { 'token': this.token } }).then(res => {
        console.log(res)
        if (res.data.success === true) {
          this.editVisible = false
          this.$message.success('修改记录成功！')
          this.queryInOurOutRecord()
        } else {
          this.$message.error(res.data.errorMsg)
        }
      })
    },
    //显示出入库记录明细
    searchRecordMingXi (searchInOutNumber) {
      console.log('出入库记录明细', searchInOutNumber)
      this.mingXiVisible = true
      this.showRecordMingXi.inOutNumber = searchInOutNumber
      this.showRecordMingXi.operateNo = this.userId
      this.showRecordMingXi.traceLogId = new Date().getTime()
      this.$http.post('store/singleStoreInOrOutList', this.showRecordMingXi, { headers: { 'token': this.token } }).then(res => {
        console.log('记录明细', res)
        this.recordMingXiList = res.data.result.list
        this.recordMingXiList_total = res.data.result.total
      })
    },
    //删除出入库记录
    deleteRecord (id) {
      this.$confirm('此操作将永久删除该条记录, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$http.post('store/delInOrOutRecord', {
            operateNo: this.userId,
            id: id,
            traceLogId: new Date().getTime()
          },
          { headers: { 'token': this.token } }).then(res => {
          console.log(res)
          if (res.data.success === true) {
            this.$message.success('删除成功')
            this.queryInOurOutRecord()
          } else {
            this.$message.error(res.data.errorMsg)
          }
        }).catch(() => {
          this.$message.info('已取消删除')
        })
      })
    },
    //添加出入库记录
    addRecord () {
      this.addRecordForm.operateNo = this.userId
      this.addRecordForm.traceLogId = new Date().getTime()
      this.$http.post('store/addInOrOutRecord', this.addRecordForm, { headers: { 'token': this.token } }).then(res => {
        console.log('添加出入库记录', res)
        if (res.data.success === true) {
          this.$message.success('添加' + res.data.result.inOutNumber + '成功！')
          this.addRecordVisible = false
          this.addRecordForm = {}
          this.queryInOurOutRecord()
          this.$emit('flushStoreEnum')
        } else {
          this.$message.error(res.data.errorMsg)
        }
      })
    },
    //确认导入
    confirmImport () {
      this.$refs.uploadFile.submit()
      setTimeout(() => {
        this.$refs.uploadFile.clearFiles()
      }, 1000)
      this.importMingXiVisible = false
    },
    //导入成功回调
    uploadSuccess (res) {
      console.log('成功', res)
      if (res.success === false) return this.$message.error(res.errorMsg)
      this.$message.success('已解析' + res.result.totalNum + '条，导入成功' + res.result.failNum + '条，已存在' + res.result.avaliableNum + '条')
      this.queryInOurOutRecord()
    },
    //导入失败回调
    uploadError (res) {
      console.log('失败', res)
      if (res.success === false) return this.$message.error(res.errorMsg)
    },
    //导入明细时选择将导入的记录提示
    importMingXi () {
      console.log('导入明细时选择将导入的记录提示', this.currentRow)
      if (this.currentRow.id === '') return this.$message.error('请选择将导入的记录行')
      if (['进行中', '初始化'].indexOf(this.currentRow.recordStatus) === -1)
        return this.$message.error('该记录已完成，不支持导入明细！')
      this.importMingXiVisible = true
    },
    //发起入库记录审批
    startApprove () {
      console.log('请选择需要审批的记录', this.currentRow)
      if (this.currentRow.id === '') return this.$message.error('请选择需要审批的记录')
      let IDarr = []
      IDarr.push(this.currentRow.id)
      this.$http.post('/store/startApprove', {
          id: IDarr,
          operateNo: this.userId,
          traceLogId: new Date().getTime()
        },
        { headers: { 'token': this.token } }).then(res => {
        console.log('审批的记录', res)
        if (res.data.result) {
          this.$message.success('提交审批成功！')
          this.queryInOurOutRecord()
        } else {
          this.$message.error(res.data.errorMsg)
        }
      })
    },
    //清空编辑对象中的数据
    clearAddEditGoodInfoForm () {
      console.log('clearAddEditGoodInfoForm已执行')
      this.addRecordForm.warehousingBelongStore = '',
        this.addRecordForm.inNature = '',
        this.addRecordForm.receiveDepartment = '',
        this.addRecordForm.remark = ''
    },
    //导出出入库记录明细
    exportRecordMingXi () {
      if (this.currentRow.id === '') return this.$message.error('请选择将导出的记录行')
      this.$confirm('是否导出该记录的明细?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      }).then(() => {
        this.$http.post('/commons/fileSource/exportStoreIn', {
          operateNo: this.userId,
          inOutNumber: this.currentRow.inOutNumber,
          traceLogId: new Date().getTime()
        }, {
          headers: { 'token': this.token },
          responseType: 'blob'
        }).then(res => {
          console.log(res)
          if (res.status === 200) {
            const a = document.createElement('a')
            document.body.appendChild(a)
            a.href = window.URL.createObjectURL(res.data)
            a.download = this.currentRow.inOutNumber + '出入库记录明细导出.xls'
            a.click()
            window.URL.revokeObjectURL(res.data)
          } else {
            this.$message.error(res.statusText)
          }
        }).catch(e => {
          console.log(e)
          if (e === 'cancel') {
            this.$message.info('取消导出')
          } else {
            this.$message.info('导出出错,请检查该条明细数据')
          }
        })
      })
    },
    //清空下拉选择
    setValueNull (value) {
      if (value === 'projectType') {
        this.queryParameter.projectType = ''
        this.queryParameter.warehousingBelongStore = ''
      } else if (value === 'warehousingBelongStore') {
        this.queryParameter.warehousingBelongStore = ''
      } else if (value === 'recordStatus') {
        this.queryParameter.recordStatus = ''
      }
    },
    //库存查询项目部、仓库、物资类型下拉联动
    getStoreEnumByStoreAndGoodType (event) {
      let storeMap = ''
      //该if-else用于在重新选择时清空下面所有级别的值
      if (event === 'search_storeMap') {
        this.queryParameter.warehousingBelongStore = ''
      } else {
        storeMap = this.queryParameter.warehousingBelongStore
      }
      this.$http.post('/enums/storeEnum', {
          operateNo: this.userId,
          traceLogId: new Date().getTime(),
          projectName: this.queryParameter.projectType,
          storeKey: storeMap
        },
        { headers: { 'token': this.token } }).then(res => {
        console.log('库存查询模块单独枚举', res)
        if (res.data.errorCode === '403') {
          this.$message.error(res.data.errorMsg)
          return
        }
        this.storeMap = res.data.result.storeMap
      })
    },
    //改变分页大小
    changePageSize (val) {
      this.queryParameter.pageSize = val
      console.log(this.queryParameter.pageSize)
      this.queryInOurOutRecord()
    },
    //跳转页面
    changeCurrent (val) {
      this.queryParameter.pageIndex = val
      this.queryInOurOutRecord()
    },
    //上一页
    prevPage () {
      this.queryParameter.pageIndex -= 1
      this.queryInOurOutRecord()
    },
    //下一页
    nextPage () {
      this.queryParameter.pageIndex += 1
      this.queryInOurOutRecord()
    },

    //下面是显示记录明细中的分页方法
    //改变分页大小
    change_Dialog_PageSize (val) {
      this.showRecordMingXi.pageSize = val
      this.searchRecordMingXi(this.showRecordMingXi.inOutNumber)
    },
    //跳转页面
    change_Dialog_Current (val) {
      this.showRecordMingXi.pageIndex = val
      this.searchRecordMingXi(this.showRecordMingXi.inOutNumber)
    },
    //上一页
    prev_Dialog_Page () {
      this.showRecordMingXi.pageIndex -= 1
      this.searchRecordMingXi(this.showRecordMingXi.inOutNumber)
    },
    //下一页
    next_Dialog_Page () {
      this.showRecordMingXi.pageIndex += 1
      this.searchRecordMingXi(this.showRecordMingXi.inOutNumber)
    }

  },
  created () {
    this.queryInOurOutRecord()
    console.log('permissionObj', this.permissionObj)
    console.log('baseURL+++++', this.$http.defaults.baseURL)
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
