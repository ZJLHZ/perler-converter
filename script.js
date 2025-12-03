class PerlerConverter {
    constructor() {
        this.originalImage = null;
        this.processedImage = null;
        this.selectedColors = new Set();
        this.currentZoom = 1;
        this.maxZoom = 5;
        this.minZoom = 0.5;
        this.zoomStep = 0.2;
        this.gridVisible = true;
        
        this.initializeElements();
        this.bindEvents();
        this.renderColorPalette();
    }
    
    initializeElements() {
        // 获取DOM元素
        this.elements = {
            uploadArea: document.getElementById('uploadArea'),
            imageInput: document.getElementById('imageInput'),
            selectImageBtn: document.getElementById('selectImageBtn'),
            originalCanvas: document.getElementById('originalCanvas'),
            resultCanvas: document.getElementById('resultCanvas'),
            originalPlaceholder: document.getElementById('originalImagePlaceholder'),
            resultPlaceholder: document.getElementById('resultImagePlaceholder'),
            processBtn: document.getElementById('processBtn'),
            boardSizeInputs: document.querySelectorAll('input[name="boardSize"]'),
            colorCountSelect: document.getElementById('colorCount'),
            ditheringSlider: document.getElementById('dithering'),
            brightnessSlider: document.getElementById('brightness'),
            colorPalette: document.getElementById('colorPalette'),
            gridToggle: document.getElementById('gridToggle'),
            zoomInBtn: document.getElementById('zoomInBtn'),
            zoomOutBtn: document.getElementById('zoomOutBtn'),
            resetZoomBtn: document.getElementById('resetZoomBtn'),
            materialsBody: document.getElementById('materialsBody'),
            materialsTable: document.getElementById('materialsTable'),
            materialsPlaceholder: document.getElementById('materialsPlaceholder'),
            totalBeads: document.getElementById('totalBeads'),
            downloadPNGBtn: document.getElementById('downloadPNGBtn'),
            downloadPDFBtn: document.getElementById('downloadPDFBtn'),
            downloadCSVBtn: document.getElementById('downloadCSVBtn'),
            customizeColorsBtn: document.getElementById('customizeColorsBtn')
        };
        
        this.originalCtx = this.elements.originalCanvas.getContext('2d');
        this.resultCtx = this.elements.resultCanvas.getContext('2d');
        
        // 初始化默认颜色选择
        this.selectedColors = new Set(palettes["16"]);
    }
    
    bindEvents() {
        // 图片上传相关
        this.elements.selectImageBtn.addEventListener('click', () => {
            this.elements.imageInput.click();
        });
        
        this.elements.imageInput.addEventListener('change', (e) => {
            if (e.target.files[0]) {
                this.loadImage(e.target.files[0]);
            }
        });
        
        // 拖放上传
        this.elements.uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            this.elements.uploadArea.classList.add('dragover');
        });
        
        this.elements.uploadArea.addEventListener('dragleave', () => {
            this.elements.uploadArea.classList.remove('dragover');
        });
        
        this.elements.uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            this.elements.uploadArea.classList.remove('dragover');
            
            if (e.dataTransfer.files[0]) {
                this.loadImage(e.dataTransfer.files[0]);
            }
        });
        
        // 处理按钮
        this.elements.processBtn.addEventListener('click', () => {
            this.processImage();
        });
        
        // 缩放控制
        this.elements.zoomInBtn.addEventListener('click', () => {
            this.zoomImage('in');
        });
        
        this.elements.zoomOutBtn.addEventListener('click', () => {
            this.zoomImage('out');
        });
        
        this.elements.resetZoomBtn.addEventListener('click', () => {
            this.currentZoom = 1;
            this.updateCanvasScale();
        });
        
        // 网格开关
        this.elements.gridToggle.addEventListener('change', (e) => {
            this.gridVisible = e.target.checked;
            if (this.processedImage) {
                this.drawResultCanvas();
            }
        });
        
        // 颜色数量变化
        this.elements.colorCountSelect.addEventListener('change', (e) => {
            const count = e.target.value;
            this.selectedColors = new Set(palettes[count]);
            this.renderColorPalette();
        });
        
        // 下载按钮
        this.elements.downloadPNGBtn.addEventListener('click', () => {
            this.downloadResult('png');
        });
        
        this.elements.downloadPDFBtn.addEventListener('click', () => {
            this.downloadResult('pdf');
        });
        
        this.elements.downloadCSVBtn.addEventListener('click', () => {
            this.downloadMaterialsList();
        });
        
        // 自定义颜色按钮
        this.elements.customizeColorsBtn.addEventListener('click', () => {
            this.showColorCustomizer();
        });
    }
    
    loadImage(file) {
        // 检查文件大小
        if (file.size > 5 * 1024 * 1024) {
            alert('图片太大！请选择小于5MB的图片。');
            return;
        }
        
        // 检查文件类型
        if (!file.type.match('image.*')) {
            alert('请选择有效的图片文件！');
            return;
        }
        
        const reader = new FileReader();
        
        reader.onload = (e) => {
            this.originalImage = new Image();
            this.originalImage.onload = () => {
                // 显示原图
                this.elements.originalPlaceholder.hidden = true;
                this.elements.originalCanvas.hidden = false;
                
                // 设置画布尺寸
                const maxWidth = 400;
                const scale = maxWidth / this.originalImage.width;
                this.elements.originalCanvas.width = this.originalImage.width * scale;
                this.elements.originalCanvas.height = this.originalImage.height * scale;
                
                // 绘制原图
                this.originalCtx.drawImage(
                    this.originalImage, 
                    0, 0, 
                    this.elements.originalCanvas.width, 
                    this.elements.originalCanvas.height
                );
                
                // 启用处理按钮
                this.elements.processBtn.disabled = false;
            };
            this.originalImage.src = e.target.result;
        };
        
        reader.readAsDataURL(file);
    }
    
    renderColorPalette() {
        this.elements.colorPalette.innerHTML = '';
        
        const selectedCount = this.selectedColors.size;
        const allColors = perlerColorPalette;
        
        // 如果选择的是预定义调色板，只显示那些颜色
        const colorsToShow = selectedCount <= 32 ? 
            allColors.filter(color => this.selectedColors.has(color.hex)) : 
            allColors;
        
        colorsToShow.forEach(color => {
            const swatch = document.createElement('div');
            swatch.className = 'color-swatch';
            if (this.selectedColors.has(color.hex)) {
                swatch.classList.add('selected');
            }
            swatch.style.backgroundColor = color.hex;
            swatch.title = `${color.name}\n${color.hex}`;
            
            swatch.addEventListener('click', () => {
                if (this.selectedColors.has(color.hex)) {
                    this.selectedColors.delete(color.hex);
                    swatch.classList.remove('selected');
                } else {
                    this.selectedColors.add(color.hex);
                    swatch.classList.add('selected');
                }
            });
            
            this.elements.colorPalette.appendChild(swatch);
        });
    }
    
    async processImage() {
        if (!this.originalImage) return;
        
        // 获取参数
        const boardSize = parseInt(document.querySelector('input[name="boardSize"]:checked').value);
        const colorCount = parseInt(this.elements.colorCountSelect.value);
        const dithering = parseInt(this.elements.ditheringSlider.value) / 100;
        const brightness = parseInt(this.elements.brightnessSlider.value);
        
        // 显示加载状态
        this.elements.processBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 处理中...';
        this.elements.processBtn.disabled = true;
        
        // 使用setTimeout让UI有机会更新
        setTimeout(() => {
            try {
                // 1. 创建临时画布用于处理
                const tempCanvas = document.createElement('canvas');
                const tempCtx = tempCanvas.getContext('2d');
                
                // 2. 调整图片到目标尺寸
                tempCanvas.width = boardSize;
                tempCanvas.height = boardSize;
                
                // 计算缩放，保持比例
                const scale = Math.min(
                    boardSize / this.originalImage.width,
                    boardSize / this.originalImage.height
                );
                
                const scaledWidth = this.originalImage.width * scale;
                const scaledHeight = this.originalImage.height * scale;
                const offsetX = (boardSize - scaledWidth) / 2;
                const offsetY = (boardSize - scaledHeight) / 2;
                
                tempCtx.fillStyle = '#FFFFFF';
                tempCtx.fillRect(0, 0, boardSize, boardSize);
                tempCtx.drawImage(
                    this.originalImage, 
                    offsetX, offsetY, 
                    scaledWidth, 
                    scaledHeight
                );
                
                // 3. 调整亮度
                if (brightness !== 0) {
                    this.adjustBrightness(tempCtx, tempCanvas, brightness);
                }
                
                // 4. 获取图像数据
                const imageData = tempCtx.getImageData(0, 0, boardSize, boardSize);
                const data = imageData.data;
                
                // 5. 颜色量化（转换为拼豆颜色）
                const availableColors = Array.from(this.selectedColors).map(hex => {
                    return hex.startsWith('#') ? hex : `#${hex}`;
                });
                
                for (let i = 0; i < data.length; i += 4) {
                    const r = data[i];
                    const g = data[i + 1];
                    const b = data[i + 2];
                    
                    // 应用抖动
                    if (dithering > 0 && Math.random() < dithering) {
                        // 简单的随机抖动
                        const nearestColor = this.findNearestColor(r, g, b, availableColors);
                        const color = this.hexToRgb(nearestColor);
                        data[i] = color.r;
                        data[i + 1] = color.g;
                        data[i + 2] = color.b;
                    } else {
                        // 找到最接近的颜色
                        const nearestColor = this.findNearestColor(r, g, b, availableColors);
                        const color = this.hexToRgb(nearestColor);
                        data[i] = color.r;
                        data[i + 1] = color.g;
                        data[i + 2] = color.b;
                    }
                }
                
                // 6. 绘制到结果画布
                this.elements.resultPlaceholder.hidden = true;
                this.elements.resultCanvas.hidden = false;
                
                // 设置画布尺寸（放大显示）
                const displaySize = 400;
                this.elements.resultCanvas.width = boardSize;
                this.elements.resultCanvas.height = boardSize;
                
                this.resultCtx.putImageData(imageData, 0, 0);
                
                // 7. 更新显示
                this.processedImage = imageData;
                this.drawResultCanvas();
                
                // 8. 生成材料清单
                this.generateMaterialsList(imageData, availableColors);
                
                // 9. 恢复按钮状态
                this.elements.processBtn.innerHTML = '<i class="fas fa-magic"></i> 生成拼豆图纸';
                this.elements.processBtn.disabled = false;
                
            } catch (error) {
                console.error('处理图片时出错:', error);
                alert('处理图片时出错，请重试！');
                this.elements.processBtn.innerHTML = '<i class="fas fa-magic"></i> 生成拼豆图纸';
                this.elements.processBtn.disabled = false;
            }
        }, 10);
    }
    
    findNearestColor(r, g, b, colorPalette) {
        let minDistance = Infinity;
        let nearestColor = colorPalette[0];
        
        for (const hexColor of colorPalette) {
            const color = this.hexToRgb(hexColor);
            const distance = this.colorDistance(r, g, b, color.r, color.g, color.b);
            
            if (distance < minDistance) {
                minDistance = distance;
                nearestColor = hexColor;
            }
        }
        
        return nearestColor;
    }
    
    colorDistance(r1, g1, b1, r2, g2, b2) {
        // 使用欧几里得距离
        return Math.sqrt(
            Math.pow(r1 - r2, 2) + 
            Math.pow(g1 - g2, 2) + 
            Math.pow(b1 - b2, 2)
        );
    }
    
    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : { r: 0, g: 0, b: 0 };
    }
    
    adjustBrightness(ctx, canvas, brightness) {
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        
        for (let i = 0; i < data.length; i += 4) {
            data[i] = this.clamp(data[i] + brightness, 0, 255);
            data[i + 1] = this.clamp(data[i + 1] + brightness, 0, 255);
            data[i + 2] = this.clamp(data[i + 2] + brightness, 0, 255);
        }
        
        ctx.putImageData(imageData, 0, 0);
    }
    
    clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    }
    
    drawResultCanvas() {
        if (!this.processedImage) return;
        
        const canvas = this.elements.resultCanvas;
        const ctx = this.resultCtx;
        const boardSize = canvas.width;
        
        // 清空画布
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // 绘制像素化的图片
        const imageData = this.processedImage;
        ctx.putImageData(imageData, 0, 0);
        
        // 绘制网格（如果启用）
        if (this.gridVisible) {
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
            ctx.lineWidth = 0.5;
            
            // 垂直线
            for (let x = 0; x <= boardSize; x++) {
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x, boardSize);
                ctx.stroke();
            }
            
            // 水平线
            for (let y = 0; y <= boardSize; y++) {
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(boardSize, y);
                ctx.stroke();
            }
        }
        
        // 应用缩放
        this.updateCanvasScale();
    }
    
    updateCanvasScale() {
        const canvas = this.elements.resultCanvas;
        const originalWidth = canvas.width;
        const originalHeight = canvas.height;
        
        // 设置显示尺寸
        canvas.style.width = `${originalWidth * this.currentZoom}px`;
        canvas.style.height = `${originalHeight * this.currentZoom}px`;
    }
    
    zoomImage(direction) {
        if (direction === 'in') {
            this.currentZoom = Math.min(this.currentZoom + this.zoomStep, this.maxZoom);
        } else {
            this.currentZoom = Math.max(this.currentZoom - this.zoomStep, this.minZoom);
        }
        this.updateCanvasScale();
    }
    
    generateMaterialsList(imageData, colorPalette) {
        const data = imageData.data;
        const boardSize = imageData.width;
        const colorCount = {};
        
        // 统计每种颜色的使用次数
        for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            
            // 找到对应的颜色
            const hexColor = this.rgbToHex(r, g, b);
            colorCount[hexColor] = (colorCount[hexColor] || 0) + 1;
        }
        
        // 更新表格
        this.elements.materialsPlaceholder.hidden = true;
        this.elements.materialsTable.hidden = false;
        
        this.elements.materialsBody.innerHTML = '';
        let totalBeads = 0;
        
        // 按数量排序
        const sortedColors = Object.entries(colorCount)
            .sort((a, b) => b[1] - a[1])
            .filter(([hex]) => hex !== '#ffffff'); // 过滤白色背景
        
        sortedColors.forEach(([hex, count]) => {
            const colorInfo = perlerColorPalette.find(c => c.hex.toLowerCase() === hex.toLowerCase()) || 
                             { name: '自定义色', hex: hex, rgb: this.hexToRgb(hex) };
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td><div class="color-sample" style="background-color: ${hex}"></div></td>
                <td>${colorInfo.name}</td>
                <td>${count}</td>
                <td><code>${hex}</code></td>
            `;
            
            this.elements.materialsBody.appendChild(row);
            totalBeads += count;
        });
        
        // 更新总计
        this.elements.totalBeads.textContent = totalBeads;
        
        // 保存数据供导出使用
        this.materialsData = {
            colors: sortedColors,
            total: totalBeads,
            boardSize: boardSize,
            date: new Date().toLocaleString()
        };
    }
    
    rgbToHex(r, g, b) {
        return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
    }
    
    downloadResult(format) {
        if (!this.processedImage) {
            alert('请先生成拼豆图纸！');
            return;
        }
        
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const boardSize = this.elements.resultCanvas.width;
        
        // 创建高分辨率版本用于下载
        const scale = 10; // 放大10倍，便于打印
        canvas.width = boardSize * scale;
        canvas.height = boardSize * scale;
        
        // 绘制放大的像素
        const imageData = this.processedImage;
        const data = imageData.data;
        
        // 创建高分辨率图像数据
        const highResImageData = ctx.createImageData(canvas.width, canvas.height);
        const highResData = highResImageData.data;
        
        for (let y = 0; y < boardSize; y++) {
            for (let x = 0; x < boardSize; x++) {
                const index = (y * boardSize + x) * 4;
                const r = data[index];
                const g = data[index + 1];
                const b = data[index + 2];
                
                // 填充放大后的像素区域
                for (let dy = 0; dy < scale; dy++) {
                    for (let dx = 0; dx < scale; dx++) {
                        const highResIndex = ((y * scale + dy) * canvas.width + (x * scale + dx)) * 4;
                        highResData[highResIndex] = r;
                        highResData[highResIndex + 1] = g;
                        highResData[highResIndex + 2] = b;
                        highResData[highResIndex + 3] = 255;
                    }
                }
            }
        }
        
        ctx.putImageData(highResImageData, 0, 0);
        
        // 添加网格（可选）
        if (this.gridVisible) {
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
            ctx.lineWidth = 1;
            
            // 垂直线
            for (let x = 0; x <= boardSize; x++) {
                ctx.beginPath();
                ctx.moveTo(x * scale, 0);
                ctx.lineTo(x * scale, canvas.height);
                ctx.stroke();
            }
            
            // 水平线
            for (let y = 0; y <= boardSize; y++) {
                ctx.beginPath();
                ctx.moveTo(0, y * scale);
                ctx.lineTo(canvas.width, y * scale);
                ctx.stroke();
            }
        }
        
        // 添加坐标标签（每5格）
        ctx.fillStyle = '#000000';
        ctx.font = `${scale * 2}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        for (let x = 0; x < boardSize; x += 5) {
            ctx.fillText(x.toString(), x * scale + scale / 2, -scale);
            ctx.fillText(x.toString(), x * scale + scale / 2, canvas.height + scale * 2);
        }
        
        for (let y = 0; y < boardSize; y += 5) {
            ctx.fillText(y.toString(), -scale * 2, y * scale + scale / 2);
            ctx.fillText(y.toString(), canvas.width + scale * 2, y * scale + scale / 2);
        }
        
        // 添加标题和信息
        // ctx.fillStyle = '#333333';
        // ctx.font = `${scale * 3}px Arial`;
        // ctx.textAlign = 'left';
        // ctx.fillText('拼豆图纸', scale * 2, scale * 2);
        // ctx.font = `${scale * 1.5}px Arial`;
        // ctx.fillText(`尺寸: ${boardSize}×${boardSize}`, scale * 2, scale * 5);
        // ctx.fillText(`日期: ${new Date().toLocaleDateString()}`, scale * 2, scale * 7);
        
        // 下载
        const link = document.createElement('a');
        
        if (format === 'png') {
            link.download = `perler-${boardSize}x${boardSize}-${Date.now()}.png`;
            link.href = canvas.toDataURL('image/png');
        } else if (format === 'pdf') {
            // 注意：PDF生成需要额外的库，这里提供基本实现
            alert('PDF生成功能需要集成jsPDF库。请先下载PNG版本。');
            return;
        }
        
        link.click();
    }
    
    downloadMaterialsList() {
        if (!this.materialsData) {
            alert('没有可导出的材料清单！');
            return;
        }
        
        const { colors, total, boardSize, date } = this.materialsData;
        
        // 创建CSV内容
        let csv = '拼豆材料清单\n\n';
        csv += `图纸尺寸,${boardSize}×${boardSize}\n`;
        csv += `生成日期,${date}\n`;
        csv += `总豆子数,${total}\n\n`;
        csv += '颜色,名称,数量,色号\n';
        
        colors.forEach(([hex, count]) => {
            const colorInfo = perlerColorPalette.find(c => c.hex.toLowerCase() === hex.toLowerCase()) || 
                             { name: '自定义色' };
            csv += `${hex},${colorInfo.name},${count},${hex}\n`;
        });
        
        // 创建下载链接
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', `perler-materials-${boardSize}x${boardSize}-${Date.now()}.csv`);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
    
    showColorCustomizer() {
        // 创建颜色选择器模态框
        const modal = document.createElement('div');
        modal.className = 'color-modal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.5);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1000;
        `;
        
        const modalContent = document.createElement('div');
        modalContent.style.cssText = `
            background: white;
            padding: 30px;
            border-radius: 12px;
            max-width: 800px;
            max-height: 80vh;
            overflow-y: auto;
        `;
        
        let html = '<h3>自定义颜色调色板</h3>';
        html += '<p>选择或取消选择颜色：</p>';
        html += '<div class="color-groups">';
        
        // 按颜色组显示
        Object.entries(colorGroups).forEach(([groupName, colors]) => {
            if (colors.length > 0) {
                html += `<h4>${groupName}</h4>`;
                html += '<div class="color-group" style="display: grid; grid-template-columns: repeat(8, 1fr); gap: 8px; margin-bottom: 20px;">';
                
                colors.forEach(color => {
                    const isSelected = this.selectedColors.has(color.hex);
                    html += `
                        <div class="color-swatch-custom ${isSelected ? 'selected' : ''}" 
                             style="background-color: ${color.hex}; width: 40px; height: 40px; border-radius: 4px; cursor: pointer; position: relative; border: 2px solid ${isSelected ? '#4a6fa5' : '#e2e8f0'};"
                             data-color="${color.hex}"
                             title="${color.name}">
                            ${isSelected ? '<div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); color: white; font-weight: bold;">✓</div>' : ''}
                        </div>
                    `;
                });
                
                html += '</div>';
            }
        });
        
        html += '</div>';
        html += '<div style="display: flex; gap: 10px; margin-top: 20px;">';
        html += '<button id="saveColorsBtn" style="padding: 10px 20px; background: #4a6fa5; color: white; border: none; border-radius: 6px; cursor: pointer;">保存选择</button>';
        html += '<button id="cancelColorsBtn" style="padding: 10px 20px; background: #e2e8f0; color: #4a5568; border: none; border-radius: 6px; cursor: pointer;">取消</button>';
        html += '</div>';
        
        modalContent.innerHTML = html;
        modal.appendChild(modalContent);
        document.body.appendChild(modal);
        
        // 绑定事件
        modalContent.querySelectorAll('.color-swatch-custom').forEach(swatch => {
            swatch.addEventListener('click', function() {
                const color = this.getAttribute('data-color');
                const isSelected = this.classList.contains('selected');
                
                if (isSelected) {
                    this.classList.remove('selected');
                    this.style.borderColor = '#e2e8f0';
                    this.innerHTML = '';
                } else {
                    this.classList.add('selected');
                    this.style.borderColor = '#4a6fa5';
                    this.innerHTML = '<div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); color: white; font-weight: bold;">✓</div>';
                }
            });
        });
        
        modalContent.querySelector('#saveColorsBtn').addEventListener('click', () => {
            const selected = [];
            modalContent.querySelectorAll('.color-swatch-custom.selected').forEach(swatch => {
                selected.push(swatch.getAttribute('data-color'));
            });
            
            if (selected.length > 0) {
                this.selectedColors = new Set(selected);
                this.renderColorPalette();
                document.body.removeChild(modal);
                
                // 更新颜色数量选择
                const count = selected.length <= 8 ? '8' : 
                              selected.length <= 16 ? '16' : 
                              selected.length <= 32 ? '32' : '64';
                this.elements.colorCountSelect.value = count;
            } else {
                alert('请至少选择一个颜色！');
            }
        });
        
        modalContent.querySelector('#cancelColorsBtn').addEventListener('click', () => {
            document.body.removeChild(modal);
        });
        
        // 点击背景关闭
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        });
    }
}

// 页面加载完成后初始化应用
document.addEventListener('DOMContentLoaded', () => {
    window.perlerApp = new PerlerConverter();
});