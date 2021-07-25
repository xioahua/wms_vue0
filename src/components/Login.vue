<template>
  <div class="login_container">
    <div class="login_box">
      <el-row class="login-header">登陆</el-row>
      <el-row>
        <el-form label-width="70px" ref="loginFormRef" :model="loginForm" :rules="loginRules" class="login_form">
          <!--表单数据绑定使用:model，不是v-model-->
          <el-form-item label="账号:" prop="userId">
            <el-col :span="21">
              <el-input placeholder="请输入账号" v-model="loginForm.userId" prefix-icon="el-icon-s-custom"></el-input>
            </el-col>
          </el-form-item>
          <el-form-item label="密码:" prop="passwordInput">
            <el-col :span="21">
              <el-input v-model="loginForm.passwordInput" placeholder="请输入密码" show-password
                        prefix-icon="el-icon-lock"></el-input>
            </el-col>
          </el-form-item>
          <el-form-item label="验证码:" prop="checkCode">
            <el-col :span="13">
              <el-input v-model="loginForm.checkCode" placeholder="请输入验证码" @keyup.enter.native="login" prefix-icon="el-icon-s-check"></el-input>
            </el-col>
            <el-col :span="7" :offset="1" style="height: 40px">
              <!-- <el-image :src="require('../assets/images/code.png')" style="height: 40px" @click="changeCodeImg()"></el-image>-->
              <el-image :src="imageCodeSrc" style="height: 40px" @click="changeCodeImg()"></el-image>
            </el-col>
          </el-form-item>
        </el-form>
      </el-row>
      <el-row class="login_button">
        <el-button type="primary" @click="login">登陆</el-button>
        <el-button type="info" @click="resetLoginForm">重置</el-button>
      </el-row>
    </div>
  </div>
</template>

<script>

export default {
  name: 'Login.vue',
  data () {
    return {
      imageCodeSrc: '',
      loginForm: {
        userId: '',
        traceLogid:'',
        passwordInput:'',
        password: '',
        checkCode: '',
      },
      loginRules: {
        userId: [
          {
            required: true,
            message: '请输入用户名',
            trigger: 'blur'
          },
        ],
        passwordInput: [
          {
            required: true,
            message: '请输入密码',
            trigger: 'blur'
          },
          {
            min: 4,
            max: 9,
            message: '长度在 4 到 9 个字符',
            trigger: 'blur'
          }
        ],
        checkCode: [
          {
            required: true,
            message: '请输入验证码',
            trigger: 'blur'
          }
        ],
      }
    }
  },
  methods: {
    // 点击更换验证码
    changeCodeImg () {
      let date = new Date().getTime()
      // console.log(date)
      this.imageCodeSrc = this.$http.defaults.baseURL + 'account/checkCode/' + date
    },
    login () {
      this.generateMD5();
      this.loginForm.traceLogid = new Date().getTime()
      this.$refs.loginFormRef.validate(valid => {
        if (!valid) return
        this.$http.post('account/login', this.loginForm).then(res => {
          console.log(res)
          if (res.data.success === false) {
            this.$message.error(res.data.errorMsg)
            this.changeCodeImg()
            this.loginForm.checkCode = ''
          } else if (res.data.success === true) {
            this.$message({
              message: '登陆成功，跳转主页',
              type: 'success'
            })
            window.sessionStorage.setItem('token', res.data.result.token)
            window.sessionStorage.setItem('userID', res.data.result.userID)
            window.sessionStorage.setItem('userName', res.data.result.userName)
            window.sessionStorage.setItem('roleId', res.data.result.roleDtoSet[0].roleId)
            window.sessionStorage.setItem('projectNameCn', res.data.result.projectNameCn)
            this.$router.push('/home')
          }
        }, error=>{
          this.$message.error(error.response.data.error)
          this.changeCodeImg()
          this.loginForm.passwordInput = ''
          this.loginForm.checkCode = ''
        })
      })
    },
    generateMD5(){
      let str1 = this.$md5(this.loginForm.passwordInput);
      let str2 = this.$md5(str1 + this.loginForm.userId);
      this.loginForm.password = this.$md5(str2 + this.loginForm.checkCode.toUpperCase());
    },
    resetLoginForm () {
      this.$refs.loginFormRef.resetFields()      // 清空表单数据
    }
  },
  created () {
    this.changeCodeImg()
  }
}
</script>

<style scoped>
.login_container {
  height: 100%;
  width: 100%;
  background-image: url(../assets/images/backgroundPic.png);
  position: absolute; /* 不可缺少 */
  z-index: 0;
  background-repeat: no-repeat;
  background-size: cover; /* 使图片平铺满整个浏览器（从宽和高的最大需求方面来满足，会使某些部分无法显示在区域中） */
}

.login_box {
  height: 330px;
  width: 400px;
  background-color: #fff;
  border-radius: 5px; /*圆角*/
  position: absolute; /*绝对定位*/
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%); /*向左移动自己宽度的一半*/
}

.login-header {
  font-size: 24pt;
  position: relative;
  left: 40%;
  top: 6%;
}

.login_form {
  position: relative;
  bottom: -38px;
  left: 5%;
  padding: 0 0;
}

.login_button {
  position: absolute;
  bottom: 20px;
  left: 35%
}
</style>
