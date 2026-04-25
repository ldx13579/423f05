<template>
  <div class="feed-edit-page">
    <el-card class="edit-card">
      <template #header>
        <h2 class="page-title">发布美食动态</h2>
      </template>

      <el-form
        ref="formRef"
        :model="feedForm"
        :rules="formRules"
        label-position="top"
        class="feed-form"
      >
        <el-form-item label="想说些什么" prop="content">
          <el-input
            v-model="feedForm.content"
            type="textarea"
            :rows="5"
            placeholder="分享您的美食瞬间..."
            maxlength="500"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="添加图片">
          <el-upload
            v-model:file-list="fileList"
            class="image-uploader"
            action="/api/upload"
            :on-success="handleUploadSuccess"
            :before-upload="beforeUpload"
            :on-remove="handleRemove"
            :limit="9"
            list-type="picture-card"
          >
            <el-icon size="24"><Plus /></el-icon>
            <template #tip>
              <div class="el-upload__tip">
                最多上传9张图片，单张不超过5MB
              </div>
            </template>
          </el-upload>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :loading="submitting" size="large" @click="submitFeed">
            发布动态
          </el-button>
          <el-button size="large" @click="goBack">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules, type UploadFile, type UploadFiles } from 'element-plus'
import { feedApi } from '@/api'
import type { CreateFeedData } from '@/types'

const router = useRouter()

const formRef = ref<FormInstance>()
const submitting = ref(false)
const fileList = ref<UploadFile[]>([])
const uploadedImages = ref<string[]>([])

const feedForm = reactive<CreateFeedData>({
  content: '',
  images: []
})

const formRules: FormRules = {
  content: [
    { required: true, message: '请输入动态内容', trigger: 'blur' },
    { min: 1, max: 500, message: '内容需要1-500个字符', trigger: 'blur' }
  ]
}

const beforeUpload = (file: File) => {
  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 5

  if (!isImage) {
    ElMessage.error('只能上传图片文件!')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过5MB!')
    return false
  }
  return true
}

const handleUploadSuccess = (response: any, file: UploadFile, files: UploadFiles) => {
  if (response.success || response.data) {
    const url = response.data?.url || response.url || response
    uploadedImages.value.push(url)
    feedForm.images = [...uploadedImages.value]
  }
}

const handleRemove = (file: UploadFile, files: UploadFiles) => {
  const index = fileList.value.findIndex(f => f.uid === file.uid)
  if (index !== -1) {
    uploadedImages.value.splice(index, 1)
    feedForm.images = [...uploadedImages.value]
  }
}

const goBack = () => {
  router.back()
}

const submitFeed = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return

    submitting.value = true
    try {
      await feedApi.createFeed({
        content: feedForm.content,
        images: feedForm.images
      })
      ElMessage.success('动态发布成功')
      router.push('/')
    } catch (error) {
      console.error('发布失败:', error)
    } finally {
      submitting.value = false
    }
  })
}
</script>

<style scoped>
.feed-edit-page {
  max-width: 700px;
  margin: 0 auto;
}

.edit-card {
  border-radius: 16px;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  margin: 0;
}

.feed-form {
  padding: 20px 0;
}

.image-uploader :deep(.el-upload--picture-card) {
  width: 100px;
  height: 100px;
}

.image-uploader :deep(.el-upload-list--picture-card .el-upload-list__item) {
  width: 100px;
  height: 100px;
}
</style>
