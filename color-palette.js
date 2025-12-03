// 拼豆标准颜色库
const perlerColorPalette = [
    // 基础颜色
    { name: "白色", hex: "#FFFFFF", rgb: [255, 255, 255], group: "基础色" },
    { name: "黑色", hex: "#000000", rgb: [0, 0, 0], group: "基础色" },
    { name: "红色", hex: "#FF0000", rgb: [255, 0, 0], group: "基础色" },
    { name: "深红", hex: "#CC0000", rgb: [204, 0, 0], group: "红色系" },
    { name: "蓝色", hex: "#0000FF", rgb: [0, 0, 255], group: "基础色" },
    { name: "天蓝", hex: "#3399FF", rgb: [51, 153, 255], group: "蓝色系" },
    { name: "深蓝", hex: "#000099", rgb: [0, 0, 153], group: "蓝色系" },
    { name: "绿色", hex: "#00FF00", rgb: [0, 255, 0], group: "基础色" },
    { name: "草绿", hex: "#33CC33", rgb: [51, 204, 51], group: "绿色系" },
    { name: "深绿", hex: "#006600", rgb: [0, 102, 0], group: "绿色系" },
    { name: "黄色", hex: "#FFFF00", rgb: [255, 255, 0], group: "基础色" },
    { name: "柠檬黄", hex: "#FFFF99", rgb: [255, 255, 153], group: "黄色系" },
    { name: "橙色", hex: "#FF9900", rgb: [255, 153, 0], group: "橙色系" },
    { name: "紫色", hex: "#9900FF", rgb: [153, 0, 255], group: "紫色系" },
    { name: "淡紫", hex: "#CC99FF", rgb: [204, 153, 255], group: "紫色系" },
    { name: "粉色", hex: "#FF99CC", rgb: [255, 153, 204], group: "粉色系" },
    { name: "深粉", hex: "#FF3399", rgb: [255, 51, 153], group: "粉色系" },
    
    // 扩展颜色
    { name: "棕色", hex: "#996633", rgb: [153, 102, 51], group: "棕色系" },
    { name: "咖啡", hex: "#663300", rgb: [102, 51, 0], group: "棕色系" },
    { name: "灰色", hex: "#999999", rgb: [153, 153, 153], group: "灰色系" },
    { name: "深灰", hex: "#666666", rgb: [102, 102, 102], group: "灰色系" },
    { name: "青色", hex: "#00FFFF", rgb: [0, 255, 255], group: "青色系" },
    { name: "青绿", hex: "#33CCCC", rgb: [51, 204, 204], group: "青色系" },
    { name: "珊瑚红", hex: "#FF6666", rgb: [255, 102, 102], group: "红色系" },
    { name: "桃色", hex: "#FFCCCC", rgb: [255, 204, 204], group: "粉色系" },
    { name: "薄荷绿", hex: "#99FFCC", rgb: [153, 255, 204], group: "绿色系" },
    { name: "薰衣草", hex: "#CCCCFF", rgb: [204, 204, 255], group: "紫色系" },
    
    // 金属色/特殊色
    { name: "金色", hex: "#FFCC00", rgb: [255, 204, 0], group: "金属色" },
    { name: "银色", hex: "#CCCCCC", rgb: [204, 204, 204], group: "金属色" },
    { name: "透明", hex: "#F0F8FF", rgb: [240, 248, 255], group: "特殊色" },
    { name: "珍珠白", hex: "#F5F5F5", rgb: [245, 245, 245], group: "特殊色" },
    { name: "荧光绿", hex: "#99FF00", rgb: [153, 255, 0], group: "荧光色" },
    { name: "荧光橙", hex: "#FF6600", rgb: [255, 102, 0], group: "荧光色" },
];

// 按颜色组分类
const colorGroups = {
    "基础色": perlerColorPalette.filter(c => c.group === "基础色"),
    "红色系": perlerColorPalette.filter(c => c.group === "红色系"),
    "蓝色系": perlerColorPalette.filter(c => c.group === "蓝色系"),
    "绿色系": perlerColorPalette.filter(c => c.group === "绿色系"),
    "黄色系": perlerColorPalette.filter(c => c.group === "黄色系"),
    "橙色系": perlerColorPalette.filter(c => c.group === "橙色系"),
    "紫色系": perlerColorPalette.filter(c => c.group === "紫色系"),
    "粉色系": perlerColorPalette.filter(c => c.group === "粉色系"),
    "棕色系": perlerColorPalette.filter(c => c.group === "棕色系"),
    "灰色系": perlerColorPalette.filter(c => c.group === "灰色系"),
    "青色系": perlerColorPalette.filter(c => c.group === "青色系"),
    "金属色": perlerColorPalette.filter(c => c.group === "金属色"),
    "特殊色": perlerColorPalette.filter(c => c.group === "特殊色"),
    "荧光色": perlerColorPalette.filter(c => c.group === "荧光色"),
};

// 预定义调色板（不同颜色数量）
const palettes = {
    "8": ["#FFFFFF", "#000000", "#FF0000", "#0000FF", "#00FF00", "#FFFF00", "#FF9900", "#9900FF"],
    "16": ["#FFFFFF", "#000000", "#FF0000", "#CC0000", "#0000FF", "#3399FF", "#00FF00", "#33CC33", 
            "#FFFF00", "#FFFF99", "#FF9900", "#9900FF", "#CC99FF", "#FF99CC", "#996633", "#999999"],
    "32": ["#FFFFFF", "#F5F5F5", "#000000", "#333333", "#666666", "#999999", "#CCCCCC", "#FF0000", 
            "#CC0000", "#FF6666", "#FF9900", "#FFCC00", "#FFFF00", "#FFFF99", "#00FF00", "#33CC33", 
            "#006600", "#3399FF", "#0000FF", "#000099", "#9900FF", "#CC99FF", "#FF99CC", "#FF3399", 
            "#996633", "#663300", "#00FFFF", "#33CCCC", "#99FFCC", "#CCCCFF", "#FFCCCC", "#99FF00"],
    "64": perlerColorPalette.map(color => color.hex)
};