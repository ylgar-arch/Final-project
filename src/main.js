import { createApp } from 'vue'
import { createPinia } from 'pinia'
import {
  Button,
  Form,
  Input,
  InputNumber,
  Select,
  Alert,
  Spin,
  Empty,
  Tag,
  ConfigProvider,
  Popconfirm,
} from 'ant-design-vue'
import 'ant-design-vue/dist/reset.css'
import '@fontsource-variable/geologica'
import '@fontsource-variable/golos-text'
import './style.css'
import App from './App.vue'
import { t, productName } from './utils/i18n.js'
import router from './router'
const app = createApp(App)
app.use(createPinia()).use(router)
for (const component of [
  Button,
  Form,
  Input,
  InputNumber,
  Select,
  Alert,
  Spin,
  Empty,
  Tag,
  ConfigProvider,
  Popconfirm,
])
  app.use(component)
app.config.globalProperties.$t = t
app.config.globalProperties.$productName = productName
app.mount('#app')
