(function() {
  'use strict';

  const VERSION = '1.2.0';

  console.log(`[倍速插件 v${VERSION}] 插件已加载`);

  let currentPlaybackRate = 1.0;

  function detectPlatform() {
    const hostname = window.location.hostname;
    if (hostname.includes('bilibili.com')) {
      return 'bilibili';
    } else if (hostname.includes('douyin.com')) {
      return 'douyin';
    } else if (hostname.includes('youtube.com') || hostname.includes('youtu.be')) {
      return 'youtube';
    }
    return 'unknown';
  }

  function getCurrentPlaybackRateForBilibili() {
    try {
      console.log(`[倍速插件 v${VERSION}] 检测B站当前倍速`);

      const activeRateItem = document.querySelector('.bpx-player-ctrl-playbackrate-menu-item.bpx-state-active');
      if (activeRateItem) {
        const rateValue = activeRateItem.getAttribute('data-value');
        if (rateValue) {
          const rate = parseFloat(rateValue);
          console.log(`[倍速插件 v${VERSION}] B站当前倍速(菜单项): ${rate}`);
          return rate;
        }
      }

      const playbackRateBtn = document.querySelector('.bpx-player-ctrl-playbackrate');
      if (playbackRateBtn) {
        const rateText = playbackRateBtn.textContent.trim();
        console.log(`[倍速插件 v${VERSION}] B站当前倍速文本: ${rateText}`);
        
        const rateMatch = rateText.match(/(\d+\.?\d*)x/);
        if (rateMatch) {
          const rate = parseFloat(rateMatch[1]);
          console.log(`[倍速插件 v${VERSION}] B站当前倍速(解析): ${rate}`);
          return rate;
        }
      }

      console.log(`[倍速插件 v${VERSION}] B站无法确定当前倍速，使用缓存值: ${currentPlaybackRate}`);
      return currentPlaybackRate;
    } catch (error) {
      console.log(`[倍速插件 v${VERSION}] 获取B站当前倍速失败:`, error.message);
      return currentPlaybackRate;
    }
  }

  function getCurrentPlaybackRateForDouyin() {
    try {
      console.log(`[倍速插件 v${VERSION}] 检测抖音当前倍速`);

      const activeRatioItem = document.querySelector('.xgplayer-playratio-item.select, .xgplayer-playratio-item[data-id].active');
      if (activeRatioItem) {
        const dataId = activeRatioItem.getAttribute('data-id');
        if (dataId) {
          const rate = parseFloat(dataId);
          console.log(`[倍速插件 v${VERSION}] 抖音当前倍速(菜单项): ${rate}`);
          return rate;
        }
      }

      const playbackRatioText = document.querySelector('.xgplayer-setting-playbackRatio');
      if (playbackRatioText) {
        const text = playbackRatioText.textContent.trim();
        console.log(`[倍速插件 v${VERSION}] 抖音当前倍速文本: ${text}`);
        
        const rateMatch = text.match(/(\d+\.?\d*)x/);
        if (rateMatch) {
          const rate = parseFloat(rateMatch[1]);
          console.log(`[倍速插件 v${VERSION}] 抖音当前倍速(解析): ${rate}`);
          return rate;
        }
      }

      console.log(`[倍速插件 v${VERSION}] 抖音无法确定当前倍速，使用缓存值: ${currentPlaybackRate}`);
      return currentPlaybackRate;
    } catch (error) {
      console.log(`[倍速插件 v${VERSION}] 获取抖音当前倍速失败:`, error.message);
      return currentPlaybackRate;
    }
  }

  function getCurrentPlaybackRateForYouTube() {
    try {
      console.log(`[倍速插件 v${VERSION}] 检测YouTube当前倍速`);

      const video = document.querySelector('video');
      if (video && video.playbackRate) {
        const rate = video.playbackRate;
        console.log(`[倍速插件 v${VERSION}] YouTube当前倍速(视频元素): ${rate}`);
        return rate;
      }

      console.log(`[倍速插件 v${VERSION}] YouTube无法确定当前倍速，使用缓存值: ${currentPlaybackRate}`);
      return currentPlaybackRate;
    } catch (error) {
      console.log(`[倍速插件 v${VERSION}] 获取YouTube当前倍速失败:`, error.message);
      return currentPlaybackRate;
    }
  }

  function getCurrentPlaybackRate() {
    const platform = detectPlatform();
    
    switch (platform) {
      case 'bilibili':
        return getCurrentPlaybackRateForBilibili();
      case 'douyin':
        return getCurrentPlaybackRateForDouyin();
      case 'youtube':
        return getCurrentPlaybackRateForYouTube();
      default:
        return currentPlaybackRate;
    }
  }

  function togglePlaybackRateForBilibili(targetRate) {
    try {
      console.log(`[倍速插件 v${VERSION}] B站切换倍速至: ${targetRate}（仅原生触发，无兜底）`);

      const playbackRateBtn = document.querySelector('.bpx-player-ctrl-playbackrate');
      if (playbackRateBtn) {
        playbackRateBtn.click();
        
        setTimeout(() => {
          const rateMenu = document.querySelector('.bpx-player-ctrl-playbackrate-menu');
          if (rateMenu) {
            const rateOptions = rateMenu.querySelectorAll('.bpx-player-ctrl-playbackrate-menu-item');
            for (const option of rateOptions) {
              const dataValue = option.getAttribute('data-value');
              if (dataValue === targetRate.toString()) {
                option.click();
                currentPlaybackRate = targetRate;
                console.log(`[倍速插件 v${VERSION}] B站倍速切换成功: ${targetRate}`);
                showSpeedToast(targetRate);
                return true;
              }
            }
            console.log(`[倍速插件 v${VERSION}] B站未找到 ${targetRate} 倍速选项`);
          } else {
            console.log(`[倍速插件 v${VERSION}] B站倍速菜单未显示`);
          }
        }, 100);

        return true;
      } else {
        console.log(`[倍速插件 v${VERSION}] B站未找到倍速按钮`);
        return false;
      }
    } catch (error) {
      console.log(`[倍速插件 v${VERSION}] B站切换倍速失败:`, error.message);
      return false;
    }
  }

  function togglePlaybackRateForDouyin(targetRate) {
    try {
      console.log(`[倍速插件 v${VERSION}] 抖音切换倍速至: ${targetRate}（仅原生触发，无兜底）`);

      const playbackSettingBtn = document.querySelector('.xgplayer-playback-setting');
      if (playbackSettingBtn) {
        playbackSettingBtn.click();
        
        setTimeout(() => {
          const ratioItems = document.querySelectorAll('.xgplayer-playratio-item');
          for (const item of ratioItems) {
            const dataId = item.getAttribute('data-id');
            if (dataId && parseFloat(dataId) === targetRate) {
              item.click();
              currentPlaybackRate = targetRate;
              console.log(`[倍速插件 v${VERSION}] 抖音倍速切换成功: ${targetRate}`);
              showSpeedToast(targetRate);
              return true;
            }
          }
          console.log(`[倍速插件 v${VERSION}] 抖音未找到 ${targetRate} 倍速选项`);
        }, 100);

        return true;
      } else {
        console.log(`[倍速插件 v${VERSION}] 抖音未找到倍速按钮`);
        return false;
      }
    } catch (error) {
      console.log(`[倍速插件 v${VERSION}] 抖音切换倍速失败:`, error.message);
      return false;
    }
  }

  function togglePlaybackRateForYouTube(targetRate) {
    try {
      console.log(`[倍速插件 v${VERSION}] YouTube切换倍速至: ${targetRate}（直接设置播放速度）`);

      const video = document.querySelector('video');
      if (video) {
        video.playbackRate = targetRate;
        currentPlaybackRate = targetRate;
        console.log(`[倍速插件 v${VERSION}] YouTube倍速切换成功: ${targetRate}`);
        showSpeedToast(targetRate);
        return true;
      } else {
        console.log(`[倍速插件 v${VERSION}] YouTube未找到视频元素`);
        return false;
      }
    } catch (error) {
      console.log(`[倍速插件 v${VERSION}] YouTube切换倍速失败:`, error.message);
      return false;
    }
  }

  function togglePlaybackRate() {
    try {
      const platform = detectPlatform();
      
      if (platform === 'unknown') {
        console.log(`[倍速插件 v${VERSION}] 不支持的网站`);
        return;
      }

      const currentRate = getCurrentPlaybackRate();
      const targetRate = currentRate === 1.0 ? 2.0 : 1.0;
      
      console.log(`[倍速插件 v${VERSION}] 当前倍速: ${currentRate} 目标倍速: ${targetRate}`);

      switch (platform) {
        case 'bilibili':
          togglePlaybackRateForBilibili(targetRate);
          break;
        case 'douyin':
          togglePlaybackRateForDouyin(targetRate);
          break;
        case 'youtube':
          togglePlaybackRateForYouTube(targetRate);
          break;
      }
    } catch (error) {
      console.log(`[倍速插件 v${VERSION}] 切换倍速异常:`, error.message);
    }
  }

  function showSpeedToast(speed) {
    try {
      const toast = document.createElement('div');
      toast.textContent = `${speed.toFixed(1)}x`;
      toast.style.cssText = `
        position: fixed;
        top: 20px;
        left: 20px;
        z-index: 9999;
        background: rgba(0, 0, 0, 0.8);
        color: white;
        border-radius: 8px;
        padding: 12px 20px;
        font-size: 16px;
        font-weight: bold;
        transition: opacity 0.3s ease;
        opacity: 1;
      `;
      document.body.appendChild(toast);
      
      setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => {
          if (toast.parentNode) {
            toast.parentNode.removeChild(toast);
          }
        }, 300);
      }, 1000);
    } catch (error) {
      console.log(`[倍速插件 v${VERSION}] 显示提示失败:`, error.message);
    }
  }

  function checkVideoElement() {
    try {
      const videoElement = document.querySelector('video');
      if (!videoElement) {
        console.log(`[倍速插件 v${VERSION}] 未找到视频元素`);
        return false;
      }
      return true;
    } catch (error) {
      console.log(`[倍速插件 v${VERSION}] 检测视频元素失败:`, error.message);
      return false;
    }
  }

  document.addEventListener('keydown', function(e) {
    if (e.key === 'F8' || e.keyCode === 119) {
      e.preventDefault();
      
      console.log(`[倍速插件 v${VERSION}] F8键按下`);
      
      if (!checkVideoElement()) {
        return;
      }
      
      togglePlaybackRate();
    }
  });

  console.log(`[倍速插件 v${VERSION}] F8快捷键监听已启用`);
})();
