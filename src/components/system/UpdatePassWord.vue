<template>
  <div>
    <!--    面包屑导航-->
    <el-breadcrumb separator-class="el-icon-arrow-right">
      <el-breadcrumb-item :to="{ path: '/home' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>系统管理</el-breadcrumb-item>
      <el-breadcrumb-item>修改密码</el-breadcrumb-item>
    </el-breadcrumb>
    <el-card class="box-card" style="margin-top: 15px">
      <el-form label-position="right" label-width="100px" size="medium" label-suffix="："
               style="width: 30%; margin-left: 30%; margin-top: 30px">
        <el-form-item label="管理员ID">
          <el-input v-model="userID"></el-input>
        </el-form-item>
<!--        <el-form-item label="旧密码">-->
<!--          <el-input show-password v-model="oldPassword" maxlength="15" show-word-limit></el-input>-->
<!--        </el-form-item>-->
        <el-form-item label="新密码">
          <el-input show-password v-model="newPassword" maxlength="15" show-word-limit></el-input>
        </el-form-item>
        <el-form-item label="确认新密码">
          <el-input show-password v-model="rePassword" maxlength="15" show-word-limit></el-input>
        </el-form-item>
      </el-form>
      <div class="updatePasswordMessage" style="margin-top: 25px">
        <p>登录密码修改规则说明：</p>
        <p>1.密码长度为6~16位，字母区分大小写</p>
        <p>2.密码不可与账号相同</p>
      </div>
      <div style="margin-top: 20px">
        <el-button type="primary" plain @click="updatePassword">确认修改</el-button>
      </div>
    </el-card>

  </div>
</template>

<script>
export default {
  name: 'UpdatePassWord',
  data(){
    return{
      token:window.sessionStorage.getItem('token'),
      userID:window.sessionStorage.getItem('userID'),
      newPassword:'',
      rePassword:'',
    }
  },
  methods:{
    //修改密码
    updatePassword(){
      this.$http.post('account/passwordModify', {userID:this.userID, newPassword:this.newPassword,
          rePassword:this.rePassword},{headers: {'token': this.token}}).then(res=>{
        console.log('修改密码',res)
        if (res.data.success === true) {
          this.$message.success("修改密码成功！")
          this.newPassword = ''
          this.rePassword = ''
        } else {
          this.$message.error(res.data.errorMsg)
          this.newPassword = ''
          this.rePassword = ''
        }
      })
    },
  }
}
</script>

<style scoped>
.updatePasswordMessage{
  background-color: #D9EDF7;
  color: #31708f;
  text-align: left;
  padding: 1px 20px;
  width: 60%;
  margin-left: 15%;
}
</style>
