// 全局状态
let isRunning = false;
let currentStep = 1;
let simulationInterval = null;

// 流程步骤数据
const flowStepsData = {
    1: {
        title: "意图识别与任务分解",
        badge: "Step 1",
        items: [
            { icon: "fa-brain", title: "调度 Agent（Orchestrator）", desc: "使用 ReAct 模式分析用户意图，识别隐含需求与约束条件" },
            { icon: "fa-sitemap", title: "任务依赖图生成", desc: "将复杂需求拆解为原子任务节点，自动构建 DAG 依赖关系" },
            { icon: "fa-clock", title: "耗时预估", desc: "基于历史数据预测各节点执行时间，优化调度策略" }
        ],
        code: `// 任务分解示例
const taskGraph = orchestrator.decompose({
  input: "重构用户认证模块并生成单元测试",
  strategy: "plan-and-solve",
  maxDepth: 3
});
// 输出: [分析需求] → [设计接口] → [生成代码] → [编写测试] → [验证闭环]`
    },
    2: {
        title: "多 Agent 并行调度",
        badge: "Step 2",
        items: [
            { icon: "fa-network-wired", title: "拓扑排序执行", desc: "基于 DAG 依赖关系计算执行顺序，无依赖节点并行启动" },
            { icon: "fa-balance-scale", title: "动态负载均衡", desc: "监控各 Agent 负载，动态调整任务分配避免瓶颈" },
            { icon: "fa-shield-alt", title: "资源隔离", desc: "每个 Agent 运行在独立上下文，防止状态污染" }
        ],
        code: `// 并行调度示例
const executionPlan = scheduler.createPlan(taskGraph, {
  maxConcurrency: 3,
  retryPolicy: { maxRetries: 2, backoff: 'exponential' }
});
await executor.runParallel(executionPlan);`
    },
    3: {
        title: "长链推理与中间验证",
        badge: "Step 3",
        items: [
            { icon: "fa-link", title: "Chain-of-Thought 追踪", desc: "记录每步推理路径，支持中途插值与分支探索" },
            { icon: "fa-check-double", title: "中间结果验证", desc: "关键节点插入验证 Agent，确保推理方向正确" },
            { icon: "fa-undo", title: "自动回溯重试", desc: "检测到偏差时自动回溯至最近验证点重新推理" }
        ],
        code: `// 长链推理示例
const result = await chainOfThought.run({
  prompt: complexTask,
  validators: [syntaxCheck, logicCheck, securityCheck],
  maxChainLength: 10,
  backtrackOnError: true
});`
    },
    4: {
        title: "结果聚合与冲突消解",
        badge: "Step 4",
        items: [
            { icon: "fa-object-group", title: "多源结果合并", desc: "收集各 Agent 输出，基于置信度加权聚合" },
            { icon: "fa-gavel", title: "冲突仲裁机制", desc: "检测到不一致时触发仲裁 Agent，投票决定最终输出" },
            { icon: "fa-compress-alt", title: "去重与精简", desc: "消除重复信息，生成简洁一致的最终交付物" }
        ],
        code: `// 结果聚合示例
const finalResult = aggregator.merge(agentOutputs, {
  strategy: 'confidence-weighted',
  conflictResolver: 'arbitration-vote',
  deduplication: true
});`
    },
    5: {
        title: "闭环验证与交付",
        badge: "Step 5",
        items: [
            { icon: "fa-vial", title: "端到端测试", desc: "自动运行集成测试，验证各组件协同工作正常" },
            { icon: "fa-file-contract", title: "执行报告生成", desc: "生成包含完整推理链、耗时、Token 消耗的追溯报告" },
            { icon: "fa-archive", title: "知识沉淀", desc: "将本次执行经验存入向量库，优化未来调度策略" }
        ],
        code: `// 闭环验证示例
const report = await validator.validate(finalResult, {
  tests: ['integration', 'performance', 'security'],
  generateReport: true,
  storeExperience: true
});`
    }
};

// 模拟任务数据
const simulationTasks = [
    { agent: "orchestrator", name: "调度中枢", icon: "fa-brain", tasks: ["解析用户意图", "构建任务依赖图", "分配执行计划"] },
    { agent: "analyzer", name: "需求分析 Agent", icon: "fa-search", tasks: ["提取功能需求", "识别非功能约束", "输出需求规格书"] },
    { agent: "architect", name: "架构设计 Agent", icon: "fa-drafting-compass", tasks: ["设计系统架构", "定义接口契约", "绘制时序图"] },
    { agent: "coder", name: "代码生成 Agent", icon: "fa-code", tasks: ["生成认证模块", "实现 JWT 工具类", "编写 OAuth2 适配器"] },
    { agent: "tester", name: "测试验证 Agent", icon: "fa-vial", tasks: ["生成单元测试", "执行集成测试", "验证覆盖率"] }
];

// 时间线事件
const timelineEvents = [
    { step: 1, agent: "orchestrator", title: "任务分解完成", desc: "识别出 5 个原子任务，构建 DAG 依赖图", time: "0.2s", icon: "fa-sitemap" },
    { step: 2, agent: "analyzer", title: "需求分析完成", desc: "提取 12 项功能需求，3 项安全约束", time: "1.5s", icon: "fa-search" },
    { step: 2, agent: "architect", title: "架构设计完成", desc: "生成 3 层架构图，定义 8 个 API 接口", time: "2.1s", icon: "fa-drafting-compass" },
    { step: 3, agent: "coder", title: "代码生成中", desc: "生成 JWTAuth.java (156 lines), OAuth2Adapter.java (203 lines)", time: "3.8s", icon: "fa-code" },
    { step: 3, agent: "coder", title: "代码生成完成", desc: "总计生成 5 个文件，1,247 行代码", time: "5.2s", icon: "fa-check" },
    { step: 4, agent: "tester", title: "测试用例生成", desc: "生成 24 个单元测试，覆盖 92% 分支", time: "6.1s", icon: "fa-vial" },
    { step: 4, agent: "tester", title: "测试执行完成", desc: "全部通过，0 失败，平均耗时 0.3s", time: "7.5s", icon: "fa-check-circle" },
    { step: 5, agent: "orchestrator", title: "闭环验证通过", desc: "生成执行报告，Token 消耗: 12,847", time: "8.0s", icon: "fa-flag-checkered" }
];

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initScrollEffects();
    initWorkflow();
    initTabs();
    initCharts();
    animateNumbers();
});

// 导航
function initNavigation() {
    const links = document.querySelectorAll('.nav-links a');
    links.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = link.getAttribute('href');
            scrollToSection(target.slice(1));
            links.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
        });
    });
}

function scrollToSection(id) {
    const element = document.getElementById(id);
    if (element) {
        const offset = 80;
        const top = element.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top, behavior: 'smooth' });
    }
}

// 滚动效果
function initScrollEffects() {
    const navbar = document.getElementById('navbar');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // 更新导航高亮
        const sections = ['overview', 'workflow', 'demo', 'metrics'];
        const links = document.querySelectorAll('.nav-links a');

        sections.forEach((section, index) => {
            const el = document.getElementById(section);
            if (el) {
                const rect = el.getBoundingClientRect();
                if (rect.top <= 100 && rect.bottom >= 100) {
                    links.forEach(l => l.classList.remove('active'));
                    links[index]?.classList.add('active');
                }
            }
        });
    });
}

// 工作流交互
function initWorkflow() {
    const steps = document.querySelectorAll('.flow-step');
    steps.forEach(step => {
        step.addEventListener('click', () => {
            const stepNum = parseInt(step.dataset.step);
            updateFlowDetail(stepNum);
            steps.forEach(s => s.classList.remove('active'));
            step.classList.add('active');
        });
    });
    updateFlowDetail(1);
}

function updateFlowDetail(stepNum) {
    const data = flowStepsData[stepNum];
    const detail = document.getElementById('flow-detail');

    const itemsHtml = data.items.map(item => `
        <div class="detail-item">
            <i class="fas ${item.icon}"></i>
            <div>
                <strong>${item.title}</strong>
                <p>${item.desc}</p>
            </div>
        </div>
    `).join('');

    detail.innerHTML = `
        <div class="detail-header">
            <span class="detail-badge">${data.badge}</span>
            <h3>${data.title}</h3>
        </div>
        <div class="detail-body">
            ${itemsHtml}
        </div>
        <div class="code-snippet">
            <pre><code>${data.code}</code></pre>
        </div>
    `;

    drawFlowCanvas(stepNum);
}

function drawFlowCanvas(stepNum) {
    const canvas = document.getElementById('flow-canvas');
    canvas.innerHTML = '';

    const nodes = [
        { id: 'user', label: '用户输入', x: 20, y: 90, icon: 'fa-user' },
        { id: 'orch', label: '调度中枢', x: 150, y: 90, icon: 'fa-brain' },
        { id: 'a1', label: '分析Agent', x: 280, y: 40, icon: 'fa-search' },
        { id: 'a2', label: '设计Agent', x: 280, y: 90, icon: 'fa-drafting-compass' },
        { id: 'a3', label: '编码Agent', x: 280, y: 140, icon: 'fa-code' },
        { id: 'merge', label: '聚合器', x: 410, y: 90, icon: 'fa-object-group' },
        { id: 'out', label: '交付结果', x: 540, y: 90, icon: 'fa-check-circle' }
    ];

    const connections = [
        { from: 'user', to: 'orch' },
        { from: 'orch', to: 'a1' },
        { from: 'orch', to: 'a2' },
        { from: 'orch', to: 'a3' },
        { from: 'a1', to: 'merge' },
        { from: 'a2', to: 'merge' },
        { from: 'a3', to: 'merge' },
        { from: 'merge', to: 'out' }
    ];

    const highlightMap = {
        1: ['user', 'orch'],
        2: ['orch', 'a1', 'a2', 'a3'],
        3: ['a1', 'a2', 'a3'],
        4: ['a1', 'a2', 'a3', 'merge'],
        5: ['merge', 'out']
    };

    const highlighted = highlightMap[stepNum] || [];

    connections.forEach(conn => {
        const fromNode = nodes.find(n => n.id === conn.from);
        const toNode = nodes.find(n => n.id === conn.to);
        if (fromNode && toNode) {
            const arrow = document.createElement('div');
            arrow.className = 'flow-arrow';
            const isHighlighted = highlighted.includes(conn.from) && highlighted.includes(conn.to);
            arrow.style.left = (fromNode.x + 80) + 'px';
            arrow.style.top = (fromNode.y + 15) + 'px';
            arrow.style.width = (toNode.x - fromNode.x - 80) + 'px';
            arrow.style.opacity = isHighlighted ? '1' : '0.2';
            canvas.appendChild(arrow);
        }
    });

    nodes.forEach(node => {
        const el = document.createElement('div');
        el.className = 'flow-node';
        el.style.left = node.x + 'px';
        el.style.top = node.y + 'px';
        el.style.opacity = highlighted.includes(node.id) ? '1' : '0.35';
        el.style.borderColor = highlighted.includes(node.id) ? 'var(--primary)' : 'var(--border)';
        el.innerHTML = `<i class="fas ${node.icon}"></i> ${node.label}`;
        canvas.appendChild(el);
    });
}

// 标签页切换
function initTabs() {
    const tabs = document.querySelectorAll('.tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const target = tab.dataset.tab;
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
            document.getElementById(`panel-${target}`).classList.add('active');
        });
    });
}

// 运行模拟
function runSimulation() {
    if (isRunning) return;
    isRunning = true;

    const btn = document.getElementById('run-btn');
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 执行中...';
    btn.disabled = true;

    const status = document.getElementById('output-status');
    status.innerHTML = '<span class="status-dot running"></span><span>Agent 协作执行中...</span>';

    document.getElementById('timeline').innerHTML = '';
    document.getElementById('log-terminal').innerHTML = '';

    document.querySelectorAll('.agent-status-card').forEach(card => {
        card.querySelector('.agent-state').className = 'agent-state idle';
        card.querySelector('.agent-state').textContent = '空闲';
        card.querySelector('.progress-bar').style.width = '0%';
        card.querySelector('.agent-tasks').textContent = '';
    });

    addLog('SYSTEM', '收到任务请求，启动多 Agent 协作流程...');
    addLog('INFO', '调度中枢开始解析用户意图');

    let eventIndex = 0;

    simulationInterval = setInterval(() => {
        if (eventIndex >= timelineEvents.length) {
            clearInterval(simulationInterval);
            finishSimulation();
            return;
        }

        const event = timelineEvents[eventIndex];
        addTimelineEvent(event);
        updateAgentStatus(event);
        addLog('AGENT', `[${event.agent}] ${event.title}: ${event.desc}`);

        eventIndex++;
    }, 1200);
}

function addTimelineEvent(event) {
    const timeline = document.getElementById('timeline');
    const item = document.createElement('div');
    item.className = 'timeline-item';
    item.innerHTML = `
        <div class="timeline-marker">
            <div class="timeline-dot"></div>
            <div class="timeline-line"></div>
        </div>
        <div class="timeline-content">
            <h4><i class="fas ${event.icon}"></i> ${event.title}</h4>
            <p>${event.desc}</p>
            <div class="timeline-meta">
                <span><i class="fas fa-robot"></i> ${event.agent}</span>
                <span><i class="fas fa-clock"></i> ${event.time}</span>
            </div>
        </div>
    `;
    timeline.appendChild(item);
    timeline.scrollTop = timeline.scrollHeight;
}

function updateAgentStatus(event) {
    const card = document.querySelector(`[data-agent="${event.agent}"]`);
    if (!card) return;

    const state = card.querySelector('.agent-state');
    const progress = card.querySelector('.progress-bar');
    const tasks = card.querySelector('.agent-tasks');

    state.className = 'agent-state running';
    state.textContent = '执行中';

    const agentEvents = timelineEvents.filter(e => e.agent === event.agent);
    const currentEventIndex = agentEvents.findIndex(e => e === event);
    const progressPercent = ((currentEventIndex + 1) / agentEvents.length) * 100;
    progress.style.width = progressPercent + '%';

    const taskData = simulationTasks.find(t => t.agent === event.agent);
    if (taskData && taskData.tasks[currentEventIndex]) {
        tasks.textContent = taskData.tasks[currentEventIndex];
    }

    if (currentEventIndex === agentEvents.length - 1) {
        setTimeout(() => {
            state.className = 'agent-state success';
            state.textContent = '已完成';
        }, 500);
    }
}

function addLog(level, msg) {
    const terminal = document.getElementById('log-terminal');
    const line = document.createElement('div');
    line.className = 'terminal-line';
    const now = new Date();
    const time = `[${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}:${String(now.getSeconds()).padStart(2,'0')}]`;
    line.innerHTML = `
        <span class="timestamp">${time}</span>
        <span class="level">${level}</span>
        <span class="msg">${msg}</span>
    `;
    terminal.appendChild(line);
    terminal.scrollTop = terminal.scrollHeight;
}

function finishSimulation() {
    isRunning = false;

    const btn = document.getElementById('run-btn');
    btn.innerHTML = '<i class="fas fa-play"></i> 启动 Agent 协作';
    btn.disabled = false;

    const status = document.getElementById('output-status');
    status.innerHTML = '<span class="status-dot success"></span><span>执行完成，全部成功</span>';

    addLog('SYSTEM', '多 Agent 协作任务执行完毕');
    addLog('INFO', '生成执行报告: 总耗时 8.0s, Token 消耗 12,847, 代码生成 1,247 行');
    addLog('INFO', '所有验证节点通过，结果已聚合交付');
}

function clearSimulation() {
    if (isRunning) {
        clearInterval(simulationInterval);
        isRunning = false;
    }

    document.getElementById('timeline').innerHTML = `
        <div class="timeline-placeholder">
            <i class="fas fa-arrow-left"></i>
            <p>在左侧输入任务并点击启动，查看多 Agent 协作过程</p>
        </div>
    `;

    document.getElementById('log-terminal').innerHTML = `
        <div class="terminal-line system">
            <span class="timestamp">[19:26:00]</span>
            <span class="level">SYSTEM</span>
            <span class="msg">Multi-Agent 协作系统已就绪，等待任务输入...</span>
        </div>
    `;

    document.querySelectorAll('.agent-status-card').forEach(card => {
        card.querySelector('.agent-state').className = 'agent-state idle';
        card.querySelector('.agent-state').textContent = '空闲';
        card.querySelector('.progress-bar').style.width = '0%';
        card.querySelector('.agent-tasks').textContent = '';
    });

    const btn = document.getElementById('run-btn');
    btn.innerHTML = '<i class="fas fa-play"></i> 启动 Agent 协作';
    btn.disabled = false;

    const status = document.getElementById('output-status');
    status.innerHTML = '<span class="status-dot idle"></span><span>等待输入...</span>';
}

// 图表
function initCharts() {
    drawTokenChart();
    drawSuccessChart();
}

function drawTokenChart() {
    const canvas = document.getElementById('tokenChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const data = [420, 380, 450, 520, 480, 560, 610, 580, 650, 720, 680, 750, 800, 780, 820, 850, 900, 880, 920, 950, 980, 1020, 1000, 1050, 1100, 1080, 1150, 1200, 1180, 1250];
    const padding = 40;
    const chartWidth = rect.width - padding * 2;
    const chartHeight = rect.height - padding * 2;
    const maxVal = Math.max(...data) * 1.1;

    // 网格
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
        const y = padding + (chartHeight / 5) * i;
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(padding + chartWidth, y);
        ctx.stroke();

        ctx.fillStyle = 'rgba(100, 116, 139, 0.6)';
        ctx.font = '10px Inter, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(Math.round(maxVal - (maxVal / 5) * i), padding - 10, y + 3);
    }

    // 折线
    ctx.strokeStyle = '#6366f1';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    data.forEach((val, i) => {
        const x = padding + (chartWidth / (data.length - 1)) * i;
        const y = padding + chartHeight - (val / maxVal) * chartHeight;
        if (i === 0) ctx.moveTo(x, y);
        else {
            const prevX = padding + (chartWidth / (data.length - 1)) * (i - 1);
            const prevY = padding + chartHeight - (data[i - 1] / maxVal) * chartHeight;
            const cpX = (prevX + x) / 2;
            ctx.bezierCurveTo(cpX, prevY, cpX, y, x, y);
        }
    });
    ctx.stroke();

    // 填充
    ctx.lineTo(padding + chartWidth, padding + chartHeight);
    ctx.lineTo(padding, padding + chartHeight);
    ctx.closePath();
    const gradient = ctx.createLinearGradient(0, padding, 0, padding + chartHeight);
    gradient.addColorStop(0, 'rgba(99, 102, 241, 0.25)');
    gradient.addColorStop(1, 'rgba(99, 102, 241, 0)');
    ctx.fillStyle = gradient;
    ctx.fill();

    // 点
    data.forEach((val, i) => {
        const x = padding + (chartWidth / (data.length - 1)) * i;
        const y = padding + chartHeight - (val / maxVal) * chartHeight;
        ctx.fillStyle = '#6366f1';
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
    });
}

function drawSuccessChart() {
    const canvas = document.getElementById('successChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const data = [
        { label: '需求分析', value: 96, color: '#6366f1' },
        { label: '架构设计', value: 94, color: '#818cf8' },
        { label: '代码生成', value: 89, color: '#a5b4fc' },
        { label: '测试验证', value: 98, color: '#10b981' },
        { label: '聚合交付', value: 92, color: '#34d399' }
    ];

    const barWidth = 36;
    const gap = (rect.width - barWidth * data.length) / (data.length + 1);
    const maxHeight = rect.height - 70;

    data.forEach((item, i) => {
        const x = gap + (barWidth + gap) * i;
        const barHeight = (item.value / 100) * maxHeight;
        const y = rect.height - 50 - barHeight;

        // 柱子
        const gradient = ctx.createLinearGradient(0, y, 0, y + barHeight);
        gradient.addColorStop(0, item.color);
        gradient.addColorStop(1, item.color + '60');
        ctx.fillStyle = gradient;
        ctx.fillRect(x, y, barWidth, barHeight);

        // 顶部高光
        ctx.fillStyle = item.color + '40';
        ctx.fillRect(x, y, barWidth, 2);

        // 数值
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 12px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(item.value + '%', x + barWidth / 2, y - 10);

        // 标签
        ctx.fillStyle = 'rgba(100, 116, 139, 0.8)';
        ctx.font = '11px Inter, sans-serif';
        ctx.fillText(item.label, x + barWidth / 2, rect.height - 28);
    });
}

// 数字动画
function animateNumbers() {
    const tokenEl = document.getElementById('token-count');
    const taskEl = document.getElementById('task-count');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateValue(tokenEl, 0, 520, 2000, (val) => val.toFixed(0));
                animateValue(taskEl, 0, 1847, 2000, (val) => Math.floor(val).toLocaleString());
                observer.disconnect();
            }
        });
    }, { threshold: 0.5 });

    if (tokenEl) observer.observe(tokenEl);
}

function animateValue(element, start, end, duration, formatter) {
    const startTime = performance.now();

    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeProgress = 1 - Math.pow(1 - progress, 3);
        const current = start + (end - start) * easeProgress;
        element.textContent = formatter ? formatter(current) : Math.floor(current);

        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }

    requestAnimationFrame(update);
}

// 窗口大小改变时重绘图表
window.addEventListener('resize', () => {
    drawTokenChart();
    drawSuccessChart();
});
