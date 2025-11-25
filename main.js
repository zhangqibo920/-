import App from './App'
import './uni.scss'
// import tuniaoui from '@/uni_modules/tuniaoui-vue3'

// #ifndef VUE3
import Vue from 'vue'
import './uni.promisify.adaptor'
Vue.config.productionTip = false
App.mpType = 'app'
const app = new Vue({
  ...App
})

// 平台检测和初始化
app.$platformReady = function() {
  const systemInfo = uni.getSystemInfoSync();
  console.log('应用启动平台信息:', {
    platform: systemInfo.platform,
    system: systemInfo.system,
    uniPlatform: systemInfo.uniPlatform,
    brand: systemInfo.brand,
    model: systemInfo.model
  });
  
  // 鸿蒙平台特殊初始化
  if (systemInfo.uniPlatform === 'harmony' || systemInfo.system?.includes('HarmonyOS')) {
    console.log('检测到鸿蒙平台，初始化鸿蒙特有功能');
    // 鸿蒙平台初始化代码
    if (typeof plus !== 'undefined') {
      plus.runtime.getProperty(plus.runtime.appid, function(widgetInfo) {
        console.log('鸿蒙应用信息:', widgetInfo);
      });
    }
  }
  
  // 小程序平台初始化
  if (systemInfo.uniPlatform === 'mp-weixin' || systemInfo.uniPlatform === 'mp-alipay') {
    console.log('检测到小程序平台，初始化小程序特有功能');
    // 小程序平台初始化代码
  }
};

app.$mount()
app.$platformReady();
// #endif

// #ifdef VUE3
import { createSSRApp } from 'vue'
// import tuniaoui from '@/uni_modules/tuniaoui-vue3'
export function createApp() {
	const app = createSSRApp(App)
	// app.use(tuniaoui)
  
  // 平台检测和初始化
  app.config.globalProperties.$platformReady = function() {
    const systemInfo = uni.getSystemInfoSync();
    console.log('应用启动平台信息:', {
      platform: systemInfo.platform,
      system: systemInfo.system,
      uniPlatform: systemInfo.uniPlatform,
      brand: systemInfo.brand,
      model: systemInfo.model
    });
    
    // 鸿蒙平台特殊初始化
    if (systemInfo.uniPlatform === 'harmony' || systemInfo.system?.includes('HarmonyOS')) {
      console.log('检测到鸿蒙平台，初始化鸿蒙特有功能');
      // 鸿蒙平台初始化代码
    }
    
    // 小程序平台初始化
    if (systemInfo.uniPlatform === 'mp-weixin' || systemInfo.uniPlatform === 'mp-alipay') {
      console.log('检测到小程序平台，初始化小程序特有功能');
      // 小程序平台初始化代码
    }
  };
  
  return {
    app
  }
}
// #endif