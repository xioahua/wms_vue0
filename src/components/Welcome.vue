<template xmlns="http://www.w3.org/1999/html">
  <div>
      <h2>一周内各仓库出入库数据可视化图</h2><br>
      <div id="myChart" style="width: 60%; height:40vh; padding: 0; float: left; display: inline-block"></div>
      <div id="myChart02" style="width: 40%; height:40vh; float: left; display: inline-block"></div>
      <div id="myChart03" style="width: 95%; height:36vh; float: none; display: inline-block"></div>
      <div style="font-size: medium; float: right; margin-top: 40px; margin-right: 100px">
        <b style="color: #CE000A"><span v-text="projectNameCn"></span>总资产为：<span v-text="allValue"></span>元</b>
      </div><br>
  </div>
</template>

<script>
// 引入基本模板
let echarts = require('echarts/lib/echarts')
// 引入柱状图组件
require('echarts/lib/chart/bar')
require('echarts/lib/chart/pie')
// 引入提示框和title组件
require('echarts/lib/component/tooltip')
require('echarts/lib/component/legend')
require('echarts/lib/component/title')

export default {
  name: 'Welcome',
  data () {
    return {
      token: window.sessionStorage.getItem('token'),
      userId: window.sessionStorage.getItem('userID'),
      projectNameCn: window.sessionStorage.getItem('projectNameCn'),
      traceLogId: '',
      storeValueList:[],
      allValue: 0,
    }
  },

  methods: {
    // 画饼图
    draw () {
      let pieData = []
      let pie_legend_data = []
      let barData = []
      let bar_legend_data = []
      // 初始化图
      let chart01 = echarts.init(document.getElementById('myChart'));
      // 获取后台数据
      this.traceLogId = new Date().getTime();
      this.$http.post('/store/report', {
          operateNo: this.userId,
          traceLogId: this.traceLogId
        },
        { headers: { 'token': this.token } }).then(res => {
        console.log("首页可视化返回", res)
        let item;
        let inDataList = res.data.result.inDataList
        if (inDataList.length !== 0) {
          for (item in inDataList) {
            pie_legend_data.push(inDataList[item].goodName)
            pieData.push({
              value: inDataList[item].goodNum,
              name: inDataList[item].goodName
            })
          }
        }
        let outDataList = res.data.result.outDataList
        if (outDataList.length !== 0) {
          for (item in outDataList) {
            bar_legend_data.push(outDataList[item].goodName)
            barData.push({
              value: outDataList[item].goodNum,
              name: outDataList[item].goodName
            })
          }
        }
        console.log("this.data", pieData)
        console.log("legend_data", pie_legend_data)

        // 配置option
        let Option1 = {
          tooltip: {
            trigger: 'item',
            formatter: '{b} <br/>{a}: {c} ({d}%)',
          },
          legend: {
            data: pie_legend_data,
          },
          series: [
            /*{ // 饼图中心数据
              name: '入库数量', type: 'pie',selectedMode: 'single',radius: [0, '30%'],
              label: { position: 'inner',fontSize: 14,},
              labelLine: {show: false},
              data: [
                {value: 1548, name: '总公司' },
                {value: 775, name: '雅安分公司'},
                {value: 679,name: '四川分公司',selected: true}
              ]
            },*/
            {
              name: '入库数量',
              type: 'pie',
              radius: ['45%', '60%'],
              labelLine: { length: 80, },
              avoidLabelOverlap: true,   //是否启用防止标签重叠策略
              minAngle: 10,           　　 //最小的扇区角度（0 ~ 360），用于防止某个值过小导致扇区太小影响交互
              top: 80,
              label: {
                formatter: '{a|{a}}{abg|}\n{hr|}\n  {b|{b}：}{c}  {per|{d}%}  ',
                backgroundColor: '#F6F8FC',
                borderColor: '#8C8D8E',
                borderWidth: 1,
                borderRadius: 4,
                margin: 10,
                rich: {
                  a: {
                    color: '#6E7079',
                    lineHeight: 22,
                    align: 'center'
                  },
                  hr: {
                    borderColor: '#8C8D8E',
                    width: '100%',
                    borderWidth: 1,
                    height: 0
                  },
                  b: {
                    color: '#4C5058',
                    fontSize: 14,
                    fontWeight: 'bold',
                    lineHeight: 33
                  },
                  per: {
                    color: '#fff',
                    backgroundColor: '#4C5058',
                    padding: [3, 4],
                    borderRadius: 4
                  }
                },
              },
              data: pieData,
            }
          ]
        }
        chart01.setOption(Option1)

        //柱形图
        let chart02 = echarts.init(document.getElementById('myChart02'))
        let option02 = {
          tooltip: {
            trigger: 'axis',
            axisPointer: {            // 坐标轴指示器，坐标轴触发有效
              type: 'shadow'        // 默认为直线，可选为：'line' | 'shadow'
            }
          },
          title: {
            text: '近一周内各物资出库量统计图',
            left: '50%',
            textAlign: 'center'
          },
          grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            containLabel: true
          },
          xAxis: [
            {
              type: 'category',
              data: bar_legend_data,
              axisLabel: {
                interval: 0,   //横轴信息全部显示
                rotate: -15,   //-15度角倾斜显示
              },
            }
          ],
          yAxis: [
            { type: 'value' }
          ],
          series: [
            {
              name: '本周出库量',
              type: 'bar',
              barWidth: '70%', // 柱图宽度
              barMaxWidth: 50,
              // barMaxWidth: 30, // 最大宽度
              emphasis: {
                focus: 'series'
              },
              data: barData
            },
          ]
        };
        chart02.setOption(option02)
        //根据窗口的大小变动图表 --- 重点
        window.onresize = function () {
          chart01.resize();     //若有多个图表变动，可多写
          chart02.resize();     //若有多个图表变动，可多写
        }
      })
    },
    queryStoreInfo () {		//获取仓库中物资信息
      let barData = []
      let bar_legend_data = []
      this.$http.post("store/queryStore", {
          operateNo: this.userId,
          traceLogId: new Date().getTime()
        },
        { headers: { 'token': this.token } }).then(res => {
        console.log("大数据页面仓库信息", res)
        if (res.data.success === true) {
          for (let index in res.data.result.list) {
            // 求仓库资产总和
            this.allValue += Number(res.data.result.list[index].storeTotalPrice)

            bar_legend_data.push(res.data.result.list[index].storeName)
            barData.push({
              value: res.data.result.list[index].storeTotalPrice,
              name: res.data.result.list[index].storeName
            })
            this.storeValueList.push({
              "name": res.data.result.list[index].storeName,
              "value": res.data.result.list[index].storeTotalPrice
            });
          }
          console.log("---------", this.storeValueList)

          let chart03 = echarts.init(document.getElementById('myChart03'))
          let option03 = {
            tooltip: {
              trigger: 'axis',
              axisPointer: {            // 坐标轴指示器，坐标轴触发有效
                type: 'shadow'        // 默认为直线，可选为：'line' | 'shadow'
              }
            },
            title: {
              text: '本项目部各仓库资产额(元)',
              left: '50%',
              textAlign: 'center'
            },
            grid: {
              left: '3%',
              right: '4%',
              bottom: '3%',
              containLabel: true
            },
            xAxis: [
              {
                type: 'category',
                data: bar_legend_data,
                axisLabel: {
                  interval: 0,   //横轴信息全部显示
                  rotate: -15,   //-15度角倾斜显示
                },
              }
            ],
            yAxis: [
              {type: 'value',}
            ],
            series: [
              {
                name: '资产总额',
                type: 'bar',
                barWidth: '70%', // 柱图宽度
                barMaxWidth: 50,
                itemStyle:{
                  normal:{
                    color:'#5470c6'
                  }
                },
                // barMaxWidth: 30, // 最大宽度
                emphasis: {
                  focus: 'series'
                },
                data: barData
              },
            ]
          };
          chart03.setOption(option03)
          //根据窗口的大小变动图表 --- 重点
          window.addEventListener('resize',() => chart03.resize(), false);
        } else {
          this.$message.error(res.data.errorMsg)
        }
      })
    },
  },
  mounted () {
    this.draw()
    this.queryStoreInfo()
  },
}
</script>

<style scoped>

</style>
