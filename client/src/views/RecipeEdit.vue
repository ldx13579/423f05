<template>
  <div class="recipe-edit-page">
    <el-card class="edit-card">
      <template #header>
        <h2 class="page-title">{{ isEdit ? '编辑菜谱' : '发布新菜谱' }}</h2>
      </template>

      <el-form
        ref="formRef"
        :model="recipeForm"
        :rules="formRules"
        label-position="top"
        class="recipe-form"
      >
        <el-form-item label="菜谱标题" prop="title">
          <el-input
            v-model="recipeForm.title"
            placeholder="请输入菜谱标题"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="菜谱描述" prop="description">
          <el-input
            v-model="recipeForm.description"
            type="textarea"
            :rows="3"
            placeholder="请简单描述这道菜的特色"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="封面图片">
          <el-upload
            v-model:file-list="coverFileList"
            class="avatar-uploader"
            action="/api/upload"
            :show-file-list="false"
            :on-success="handleCoverSuccess"
            :before-upload="beforeUpload"
          >
            <div v-if="recipeForm.coverImage" class="cover-preview">
              <img :src="recipeForm.coverImage" class="cover-image" />
            </div>
            <div v-else class="upload-placeholder">
              <el-icon size="48"><Plus /></el-icon>
              <span>点击上传封面</span>
            </div>
          </el-upload>
        </el-form-item>

        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="菜系" prop="cuisine">
              <el-select v-model="recipeForm.cuisine" placeholder="请选择菜系" style="width: 100%">
                <el-option v-for="cuisine in cuisines" :key="cuisine" :label="cuisine" :value="cuisine" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="口味" prop="taste">
              <el-select v-model="recipeForm.taste" placeholder="请选择口味" style="width: 100%">
                <el-option v-for="taste in tastes" :key="taste" :label="taste" :value="taste" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="难度" prop="difficulty">
              <el-select v-model="recipeForm.difficulty" placeholder="请选择难度" style="width: 100%">
                <el-option label="简单" value="easy" />
                <el-option label="中等" value="medium" />
                <el-option label="困难" value="hard" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="烹饪时间(分钟)" prop="cookingTime">
              <el-input-number
                v-model="recipeForm.cookingTime"
                :min="1"
                :max="480"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="份量(人份)" prop="servings">
              <el-input-number
                v-model="recipeForm.servings"
                :min="1"
                :max="20"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="所需食材" prop="ingredients">
          <div class="ingredients-list">
            <div
              v-for="(ingredient, index) in recipeForm.ingredients"
              :key="index"
              class="ingredient-row"
            >
              <el-input
                v-model="ingredient.name"
                placeholder="食材名称"
                style="flex: 1"
              />
              <el-input
                v-model="ingredient.quantity"
                placeholder="用量"
                style="width: 150px; margin-left: 12px"
              />
              <el-button
                type="danger"
                :icon="Delete"
                circle
                @click="removeIngredient(index)"
                style="margin-left: 12px"
              />
            </div>
            <el-button type="primary" :icon="Plus" @click="addIngredient">
              添加食材
            </el-button>
          </div>
        </el-form-item>

        <el-form-item label="烹饪步骤" prop="steps">
          <div class="steps-list">
            <div
              v-for="(step, index) in recipeForm.steps"
              :key="index"
              class="step-item"
            >
              <div class="step-number">{{ index + 1 }}</div>
              <div class="step-content">
                <el-upload
                  v-model:file-list="step.imageFiles"
                  class="step-image-upload"
                  action="/api/upload"
                  :show-file-list="false"
                  :on-success="(response, file) => handleStepImageSuccess(index, response)"
                  :before-upload="beforeUpload"
                >
                  <div v-if="step.image" class="step-image-preview">
                    <img :src="step.image" class="step-thumb" />
                  </div>
                  <div v-else class="step-upload-placeholder">
                    <el-icon size="24"><Camera /></el-icon>
                    <span>添加图片</span>
                  </div>
                </el-upload>
                <el-input
                  v-model="step.description"
                  type="textarea"
                  :rows="3"
                  placeholder="请描述这一步骤的操作"
                  class="step-textarea"
                />
              </div>
              <el-button
                type="danger"
                :icon="Delete"
                circle
                @click="removeStep(index)"
                :disabled="recipeForm.steps.length <= 1"
              />
            </div>
            <el-button type="primary" :icon="Plus" @click="addStep">
              添加步骤
            </el-button>
          </div>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :loading="submitting" size="large" @click="submitRecipe">
            {{ isEdit ? '保存修改' : '发布菜谱' }}
          </el-button>
          <el-button size="large" @click="goBack">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules, type UploadFile, type UploadFiles } from 'element-plus'
import { recipeApi } from '@/api'
import type { CreateRecipeData, Ingredient, Step, Recipe } from '@/types'

const route = useRoute()
const router = useRouter()

const formRef = ref<FormInstance>()
const submitting = ref(false)
const coverFileList = ref<UploadFile[]>([])

const isEdit = computed(() => !!route.params.recipeId)
const recipeId = computed(() => route.params.recipeId as string)

const cuisines = ['川菜', '粤菜', '湘菜', '鲁菜', '苏菜', '浙菜', '闽菜', '徽菜', '西餐', '日料', '韩餐', '其他']
const tastes = ['咸鲜', '麻辣', '酸辣', '甜', '咸', '清淡', '浓香', '其他']

interface StepForm extends Step {
  imageFiles?: UploadFiles
}

interface RecipeForm extends CreateRecipeData {
  ingredients: Ingredient[]
  steps: StepForm[]
}

const recipeForm = reactive<RecipeForm>({
  title: '',
  description: '',
  coverImage: '',
  cuisine: '其他',
  taste: '其他',
  difficulty: 'medium',
  cookingTime: 30,
  servings: 2,
  ingredients: [{ name: '', quantity: '' }],
  steps: [{ description: '', order: 1 }]
})

const formRules: FormRules = {
  title: [
    { required: true, message: '请输入菜谱标题', trigger: 'blur' },
    { min: 2, max: 100, message: '标题需要2-100个字符', trigger: 'blur' }
  ],
  description: [
    { required: true, message: '请输入菜谱描述', trigger: 'blur' },
    { min: 10, max: 500, message: '描述需要10-500个字符', trigger: 'blur' }
  ],
  cuisine: [
    { required: true, message: '请选择菜系', trigger: 'change' }
  ],
  taste: [
    { required: true, message: '请选择口味', trigger: 'change' }
  ],
  difficulty: [
    { required: true, message: '请选择难度', trigger: 'change' }
  ],
  cookingTime: [
    { required: true, message: '请输入烹饪时间', trigger: 'blur' }
  ],
  servings: [
    { required: true, message: '请输入份量', trigger: 'blur' }
  ]
}

const addIngredient = () => {
  recipeForm.ingredients.push({ name: '', quantity: '' })
}

const removeIngredient = (index: number) => {
  if (recipeForm.ingredients.length > 1) {
    recipeForm.ingredients.splice(index, 1)
  }
}

const addStep = () => {
  const order = recipeForm.steps.length + 1
  recipeForm.steps.push({ description: '', order })
}

const removeStep = (index: number) => {
  if (recipeForm.steps.length > 1) {
    recipeForm.steps.splice(index, 1)
    recipeForm.steps.forEach((step, i) => {
      step.order = i + 1
    })
  }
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

const handleCoverSuccess = (response: any) => {
  if (response.success || response.data) {
    recipeForm.coverImage = response.data?.url || response.url || response
  }
}

const handleStepImageSuccess = (index: number, response: any) => {
  if (response.success || response.data) {
    recipeForm.steps[index].image = response.data?.url || response.url || response
  }
}

const goBack = () => {
  router.back()
}

const submitRecipe = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return

    const validIngredients = recipeForm.ingredients.filter(i => i.name.trim() && i.quantity.trim())
    if (validIngredients.length === 0) {
      ElMessage.warning('请至少添加一种食材')
      return
    }

    const validSteps = recipeForm.steps.filter(s => s.description.trim())
    if (validSteps.length === 0) {
      ElMessage.warning('请至少添加一个步骤')
      return
    }

    submitting.value = true
    try {
      const data: CreateRecipeData = {
        title: recipeForm.title,
        description: recipeForm.description,
        coverImage: recipeForm.coverImage,
        cuisine: recipeForm.cuisine,
        taste: recipeForm.taste,
        difficulty: recipeForm.difficulty,
        cookingTime: recipeForm.cookingTime,
        servings: recipeForm.servings,
        ingredients: validIngredients,
        steps: validSteps.map((step, index) => ({
          description: step.description,
          image: step.image,
          order: index + 1
        }))
      }

      if (isEdit.value) {
        await recipeApi.updateRecipe(recipeId.value, data)
        ElMessage.success('菜谱修改成功')
      } else {
        await recipeApi.createRecipe(data)
        ElMessage.success('菜谱发布成功')
      }
      router.push('/')
    } catch (error) {
      console.error('提交失败:', error)
    } finally {
      submitting.value = false
    }
  })
}

const loadRecipe = async () => {
  try {
    const response = await recipeApi.getRecipe(recipeId.value)
    const recipe: Recipe = response.data.recipe
    
    recipeForm.title = recipe.title
    recipeForm.description = recipe.description
    recipeForm.coverImage = recipe.coverImage || ''
    recipeForm.cuisine = recipe.cuisine
    recipeForm.taste = recipe.taste
    recipeForm.difficulty = recipe.difficulty
    recipeForm.cookingTime = recipe.cookingTime
    recipeForm.servings = recipe.servings
    recipeForm.ingredients = [...recipe.ingredients]
    recipeForm.steps = [...recipe.steps]
  } catch (error) {
    console.error('加载菜谱失败:', error)
    ElMessage.error('加载菜谱失败')
    router.push('/')
  }
}

onMounted(() => {
  if (isEdit.value) {
    loadRecipe()
  }
})
</script>

<style scoped>
.recipe-edit-page {
  max-width: 800px;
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

.recipe-form {
  padding: 20px 0;
}

.avatar-uploader :deep(.el-upload) {
  border: 1px dashed var(--el-border-color);
  border-radius: 8px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
}

.avatar-uploader :deep(.el-upload:hover) {
  border-color: var(--el-color-primary);
}

.upload-placeholder {
  width: 300px;
  height: 200px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #999;
  gap: 12px;
}

.cover-preview {
  width: 300px;
  height: 200px;
}

.cover-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.ingredients-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ingredient-row {
  display: flex;
  align-items: center;
}

.steps-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.step-item {
  display: flex;
  gap: 16px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 12px;
}

.step-number {
  width: 36px;
  height: 36px;
  background: linear-gradient(135deg, #ff6b6b, #ffa500);
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  flex-shrink: 0;
}

.step-content {
  flex: 1;
  display: flex;
  gap: 16px;
}

.step-image-upload {
  flex-shrink: 0;
}

.step-image-upload :deep(.el-upload) {
  border: 1px dashed var(--el-border-color);
  border-radius: 8px;
  cursor: pointer;
}

.step-upload-placeholder {
  width: 120px;
  height: 100px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #999;
  gap: 8px;
  font-size: 12px;
}

.step-image-preview {
  width: 120px;
  height: 100px;
}

.step-thumb {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 8px;
}

.step-textarea {
  flex: 1;
}
</style>
