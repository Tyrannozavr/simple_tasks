// Цены для кастомного тарифа
const customPrices = {
    cpuPerCore: 570,    // ₽ за ядро в месяц
    ramPerGB: 155,      // ₽ за ГБ в месяц
    ssdPerGB: 10        // ₽ за ГБ в месяц
};

// Данные конфигураций серверов
const serverConfigs = {
    dedicated: {
        title: "Выделенный сервер",
        subtitle: "Аренда железа (за данные не отвечаем)",
        description: "Полный контроль над сервером, максимальная производительность",
        categories: {
            simple: {
                title: "Попроще",
                subtitle: "ОЗУ 128 ГБ, диск обычный",
                configs: [{
                    id: "dedicated-simple-1",
                    title: "ВС Ryzen 5950X | 128GB RAM DDR5 | 500GB NVMe | 2000GB NVMe",
                    price: 22100,
                    options: [
                        { id: "nvme-2tb", label: "+2000GB NVMe", price: 1200 },
                        { id: "hdd-4tb", label: "+4000GB HDD", price: 1000 }
                    ],
                    services: [
                        { id: "admin", label: "Администрирование", price: 16000 },
                        { id: "dev-1c", label: "Доработка 1С", price: 3500, unit: "час" }
                    ]
                }]
            },
            advanced: {
                title: "Покруче",
                subtitle: "192 ГБ, диск серверный, повышенной надёжности",
                configs: [{
                    id: "dedicated-advanced-1",
                    title: "ВС Ryzen 7950X | 192GB RAM DDR5 | 1000GB NVMe Enterprise | 4000GB NVMe",
                    price: 35500,
                    options: [
                        { id: "nvme-enterprise-2tb", label: "+2000GB NVMe Enterprise", price: 2200 },
                        { id: "hdd-enterprise-8tb", label: "+8000GB HDD Enterprise", price: 1800 }
                    ],
                    services: [
                        { id: "admin", label: "Администрирование", price: 16000 },
                        { id: "dev-1c", label: "Доработка 1С", price: 3500, unit: "час" }
                    ]
                }]
            }
        }
    },
    virtual: {
        title: "Виртуальный сервер",
        subtitle: "Ответственность за бесперебойную работу",
        description: "Гарантированная стабильность, техподдержка 24/7",
        categories: {
            small: {
                title: "1–8 сотрудников в 1С",
                subtitle: "Оптимально для малого бизнеса",
                configs: [{
                    id: "virtual-small-1",
                    title: "4 vCPU | 16GB RAM | 200GB SSD | 50000 IOPS",
                    price: 8000,
                    options: [],
                    services: [
                        { id: "admin", label: "Администрирование", price: 8000 },
                        { id: "dev-1c", label: "Доработка 1С", price: 3500, unit: "час" },
                        { id: "srk", label: "СРК", price: 7.2, unit: "ГБ" },
                        { id: "router", label: "Виртуальный маршрутизатор", price: 1040 }
                    ]
                }]
            },
            medium: {
                title: "9–20 сотрудников в 1С",
                subtitle: "Для растущих компаний",
                configs: [{
                    id: "virtual-medium-1",
                    title: "8 vCPU | 32GB RAM | 400GB SSD | 100000 IOPS",
                    price: 16000,
                    options: [],
                    services: [
                        { id: "admin", label: "Администрирование", price: 12000 },
                        { id: "dev-1c", label: "Доработка 1С", price: 3500, unit: "час" },
                        { id: "srk", label: "СРК", price: 7.2, unit: "ГБ" },
                        { id: "router", label: "Виртуальный маршрутизатор", price: 1040 }
                    ]
                }]
            },
            large: {
                title: "20–50 сотрудников в 1С",
                subtitle: "Для крупного бизнеса",
                configs: [{
                    id: "virtual-large-1",
                    title: "16 vCPU | 64GB RAM | 800GB SSD | 200000 IOPS",
                    price: 24000,
                    options: [],
                    services: [
                        { id: "admin", label: "Администрирование", price: 16000 },
                        { id: "dev-1c", label: "Доработка 1С", price: 3500, unit: "час" },
                        { id: "srk", label: "СРК", price: 7.2, unit: "ГБ" },
                        { id: "router", label: "Виртуальный маршрутизатор", price: 1040 }
                    ]
                }]
            }
        }
    }
};

// Состояние калькулятора
let calculatorState = {
    serverType: null,
    category: null,
    configId: null,
    options: [],
    services: [],
    srkQuantity: 100,
    devHours: 1
};

// Инициализация
document.addEventListener('DOMContentLoaded', function() {
    initializeCalculator();
});

function initializeCalculator() {
    // Обработчики для выбора типа сервера
    document.querySelectorAll('.server-card').forEach(card => {
        card.addEventListener('click', function() {
            selectServerType(this.dataset.type);
        });
    });
}

function selectServerType(serverType) {
    // Обновляем состояние
    calculatorState.serverType = serverType;
    calculatorState.category = null;
    calculatorState.configId = null;
    calculatorState.options = [];
    calculatorState.services = [];

    // Обновляем UI
    document.querySelectorAll('.server-card').forEach(card => {
        card.classList.remove('selected');
    });
    document.querySelector(`[data-type="${serverType}"]`).classList.add('selected');

    // Показываем соответствующие конфигурации
    if (serverType === 'custom') {
        showCustomConfiguration();
    } else {
        showConfigurations(serverType);
    }
}

function showConfigurations(serverType) {
    const configDiv = document.getElementById('configurations');
    const configList = document.getElementById('config-list');
    
    configDiv.classList.remove('d-none');
    configList.innerHTML = '';

    const serverData = serverConfigs[serverType];
    
    Object.entries(serverData.categories).forEach(([categoryKey, category]) => {
        const categoryCard = createCategoryCard(categoryKey, category);
        configList.appendChild(categoryCard);
    });
}

function createCategoryCard(categoryKey, category) {
    const card = document.createElement('div');
    card.className = 'card mb-3';
    card.innerHTML = `
        <div class="card-header">
            <button class="btn btn-link text-start w-100 p-0" type="button" data-bs-toggle="collapse" data-bs-target="#collapse-${categoryKey}">
                <div class="d-flex justify-content-between align-items-center">
                    <div>
                        <h5 class="mb-1">${category.title}</h5>
                        <small class="text-muted">${category.subtitle}</small>
                    </div>
                    <i class="bi bi-chevron-down"></i>
                </div>
            </button>
        </div>
        <div class="collapse" id="collapse-${categoryKey}">
            <div class="card-body">
                <div id="configs-${categoryKey}"></div>
            </div>
        </div>
    `;

    // Добавляем конфигурации
    const configsContainer = card.querySelector(`#configs-${categoryKey}`);
    category.configs.forEach(config => {
        const configCard = createConfigCard(config, categoryKey);
        configsContainer.appendChild(configCard);
    });

    return card;
}

function createConfigCard(config, categoryKey) {
    const card = document.createElement('div');
    card.className = 'config-card card mb-3';
    card.innerHTML = `
        <div class="card-body">
            <div class="row align-items-center">
                <div class="col-md-8">
                    <h6 class="card-title">${config.title}</h6>
                    <div class="h4 text-primary mb-0">
                        ${config.price.toLocaleString('ru-RU')} ₽
                        <small class="text-muted fs-6">/мес</small>
                    </div>
                </div>
                <div class="col-md-4 text-end">
                    <button class="btn btn-outline-primary" onclick="selectConfig('${config.id}', '${categoryKey}')">
                        Выбрать
                    </button>
                </div>
            </div>
            <div id="options-${config.id}" class="mt-3" style="display: none;">
                ${createOptionsAndServices(config)}
            </div>
        </div>
    `;

    return card;
}

function createOptionsAndServices(config) {
    let html = '';

    // Дополнительные опции
    if (config.options && config.options.length > 0) {
        html += `
            <div class="mb-3">
                <h6>Дополнительные опции:</h6>
                <div class="row g-2">
        `;
        config.options.forEach(option => {
            html += `
                <div class="col-12">
                    <div class="option-item">
                        <div class="form-check">
                            <input class="form-check-input" type="checkbox" id="option-${config.id}-${option.id}" 
                                   onchange="toggleOption('${option.id}', ${option.price}, '${option.unit || 'мес'}', this.checked)">
                            <label class="form-check-label w-100" for="option-${config.id}-${option.id}">
                                <div class="d-flex justify-content-between align-items-center">
                                    <span>${option.label}</span>
                                    <span class="text-primary fw-bold">+${option.price.toLocaleString('ru-RU')} ₽/${option.unit || 'мес'}</span>
                                </div>
                            </label>
                        </div>
                    </div>
                </div>
            `;
        });
        html += '</div></div>';
    }

    // Дополнительные услуги
    if (config.services && config.services.length > 0) {
        html += `
            <div class="mb-3">
                <h6>Дополнительные услуги:</h6>
                <div class="row g-2">
        `;
        config.services.forEach(service => {
            html += `
                <div class="col-12">
                    <div class="service-item">
                        <div class="form-check">
                            <input class="form-check-input" type="checkbox" id="service-${config.id}-${service.id}" 
                                   onchange="toggleService('${service.id}', ${service.price}, '${service.unit || 'мес'}', this.checked)">
                            <label class="form-check-label w-100" for="service-${config.id}-${service.id}">
                                <div class="d-flex justify-content-between align-items-center">
                                    <span>${service.label}</span>
                                    <span class="text-primary fw-bold">${service.price.toLocaleString('ru-RU')} ₽/${service.unit || 'мес'}</span>
                                </div>
                            </label>
                        </div>
                        <div id="quantity-${config.id}-${service.id}" class="mt-2" style="display: none;">
                            ${createQuantityInput(service, config.id)}
                        </div>
                    </div>
                </div>
            `;
        });
        html += '</div></div>';
    }

    return html;
}

function createQuantityInput(service, configId) {
    if (service.id === 'srk') {
        return `
            <div class="d-flex align-items-center">
                <label class="form-label me-2 mb-0">Объем (ГБ):</label>
                <input type="number" class="form-control quantity-input" min="1" max="10000" 
                       value="${calculatorState.srkQuantity}" 
                       onchange="updateSrkQuantity(this.value)">
            </div>
        `;
    } else if (service.id === 'dev-1c') {
        return `
            <div class="d-flex align-items-center">
                <label class="form-label me-2 mb-0">Количество часов:</label>
                <input type="number" class="form-control quantity-input" min="1" max="100" 
                       value="${calculatorState.devHours}" 
                       onchange="updateDevHours(this.value)">
            </div>
        `;
    }
    return '';
}

function selectConfig(configId, categoryKey) {
    // Обновляем состояние
    calculatorState.configId = configId;
    calculatorState.category = categoryKey;
    calculatorState.options = [];
    calculatorState.services = [];

    // Обновляем UI
    document.querySelectorAll('.config-card').forEach(card => {
        card.classList.remove('selected');
    });
    
    const selectedCard = document.querySelector(`#options-${configId}`).closest('.config-card');
    selectedCard.classList.add('selected');
    
    // Показываем опции и услуги
    document.getElementById(`options-${configId}`).style.display = 'block';
    
    // Обновляем кнопку
    selectedCard.querySelector('button').textContent = 'Выбрано';
    selectedCard.querySelector('button').className = 'btn btn-primary';

    // Показываем итоговую стоимость
    showTotalCost();
}

function toggleOption(optionId, price, unit, checked) {
    if (checked) {
        calculatorState.options.push({ id: optionId, price: price, unit: unit });
    } else {
        calculatorState.options = calculatorState.options.filter(opt => opt.id !== optionId);
    }
    updateTotalCost();
}

function toggleService(serviceId, price, unit, checked) {
    if (checked) {
        let quantity = 1;
        if (serviceId === 'srk') quantity = calculatorState.srkQuantity;
        if (serviceId === 'dev-1c') quantity = calculatorState.devHours;
        
        calculatorState.services.push({ 
            id: serviceId, 
            price: price, 
            unit: unit, 
            quantity: quantity 
        });
        
        // Показываем поле количества для текущей конфигурации
        const quantityDiv = document.getElementById(`quantity-${calculatorState.configId}-${serviceId}`);
        if (quantityDiv) quantityDiv.style.display = 'block';
    } else {
        calculatorState.services = calculatorState.services.filter(srv => srv.id !== serviceId);
        
        // Скрываем поле количества для текущей конфигурации
        const quantityDiv = document.getElementById(`quantity-${calculatorState.configId}-${serviceId}`);
        if (quantityDiv) quantityDiv.style.display = 'none';
    }
    updateTotalCost();
}

function updateSrkQuantity(value) {
    calculatorState.srkQuantity = parseInt(value) || 1;
    
    // Обновляем количество в услугах
    const srkService = calculatorState.services.find(srv => srv.id === 'srk');
    if (srkService) {
        srkService.quantity = calculatorState.srkQuantity;
        updateTotalCost();
    }
}

function updateDevHours(value) {
    calculatorState.devHours = parseInt(value) || 1;
    
    // Обновляем количество в услугах
    const devService = calculatorState.services.find(srv => srv.id === 'dev-1c');
    if (devService) {
        devService.quantity = calculatorState.devHours;
        updateTotalCost();
    }
}

function showTotalCost() {
    document.getElementById('total-cost').classList.remove('d-none');
    updateTotalCost();
}

function updateTotalCost() {
    if (!calculatorState.serverType || !calculatorState.category || !calculatorState.configId) {
        return;
    }

    let monthlyCost = 0;
    let hourlyCost = 0;

    // Для кастомной конфигурации
    if (calculatorState.serverType === 'custom' && calculatorState.configId === 'custom-config') {
        const cpuCores = parseInt(document.getElementById('cpu-cores').value) || 0;
        const ramGB = parseInt(document.getElementById('ram-gb').value) || 0;
        const ssdGB = parseInt(document.getElementById('ssd-gb').value) || 0;
        
        monthlyCost = (cpuCores * customPrices.cpuPerCore) + (ramGB * customPrices.ramPerGB) + (ssdGB * customPrices.ssdPerGB);
    } else {
        // Для обычных конфигураций
        const serverData = serverConfigs[calculatorState.serverType];
        const category = serverData.categories[calculatorState.category];
        const config = category.configs.find(c => c.id === calculatorState.configId);

        if (!config) return;

        monthlyCost = config.price;

        // Добавляем стоимость опций
        calculatorState.options.forEach(option => {
            monthlyCost += option.price;
        });
    }

    // Добавляем стоимость услуг
    calculatorState.services.forEach(service => {
        if (service.unit === 'час') {
            hourlyCost += service.price * service.quantity;
        } else if (service.unit === 'ГБ') {
            monthlyCost += service.price * service.quantity;
        } else {
            monthlyCost += service.price;
        }
    });

    // Обновляем UI
    document.getElementById('monthly-cost').textContent = monthlyCost.toLocaleString('ru-RU') + ' ₽';
    
    if (hourlyCost > 0) {
        document.getElementById('hourly-cost').textContent = hourlyCost.toLocaleString('ru-RU') + ' ₽';
        document.getElementById('hourly-cost-container').style.display = 'block';
    } else {
        document.getElementById('hourly-cost-container').style.display = 'none';
    }

    // Обновляем информацию в модальном окне
    if (calculatorState.serverType === 'custom') {
        const cpuCores = parseInt(document.getElementById('cpu-cores').value) || 0;
        const ramGB = parseInt(document.getElementById('ram-gb').value) || 0;
        const ssdGB = parseInt(document.getElementById('ssd-gb').value) || 0;
        const customConfig = {
            title: `Кастомная конфигурация: ${cpuCores} ядер ЦП, ${ramGB} ГБ ОЗУ, ${ssdGB} ГБ SSD`
        };
        updateModalInfo(customConfig, monthlyCost, hourlyCost);
    } else {
        const serverData = serverConfigs[calculatorState.serverType];
        const category = serverData.categories[calculatorState.category];
        const config = category.configs.find(c => c.id === calculatorState.configId);
        if (config) {
            updateModalInfo(config, monthlyCost, hourlyCost);
        }
    }
}

function updateModalInfo(config, monthlyCost, hourlyCost) {
    const configDetails = document.getElementById('config-details');
    let html = `
        <p class="mb-2"><strong>${config.title}</strong></p>
        <div class="d-flex justify-content-between">
            <span>Ежемесячно:</span>
            <span class="fw-bold">${monthlyCost.toLocaleString('ru-RU')} ₽</span>
        </div>
    `;
    
    if (hourlyCost > 0) {
        html += `
            <div class="d-flex justify-content-between">
                <span>Почасовые услуги:</span>
                <span class="fw-bold">${hourlyCost.toLocaleString('ru-RU')} ₽</span>
            </div>
        `;
    }
    
    configDetails.innerHTML = html;
}

function submitOrder() {
    const form = document.getElementById('order-form');
    const formData = new FormData(form);
    
    const orderData = {
        name: formData.get('name') || document.getElementById('name').value,
        phone: formData.get('phone') || document.getElementById('phone').value,
        email: formData.get('email') || document.getElementById('email').value,
        company: formData.get('company') || document.getElementById('company').value,
        message: formData.get('message') || document.getElementById('message').value,
        serverType: calculatorState.serverType,
        configuration: calculatorState.configId,
        totalMonthly: calculatorState.options.reduce((sum, opt) => sum + opt.price, 0) + 
                     calculatorState.services.filter(srv => srv.unit !== 'час').reduce((sum, srv) => sum + srv.price * (srv.quantity || 1), 0),
        totalHourly: calculatorState.services.filter(srv => srv.unit === 'час').reduce((sum, srv) => sum + srv.price * (srv.quantity || 1), 0),
        selectedOptions: calculatorState.options,
        selectedServices: calculatorState.services
    };

    // В реальном приложении здесь был бы запрос к серверу
    console.log('Configuration request:', orderData);
    
    alert('Заявка отправлена! Мы свяжемся с вами в ближайшее время.');
    
    // Закрываем модальное окно
    const modal = bootstrap.Modal.getInstance(document.getElementById('orderModal'));
    modal.hide();
}

// Функции для кастомного тарифа
function showCustomConfiguration() {
    // Скрываем обычные конфигурации
    document.getElementById('configurations').classList.add('d-none');
    
    // Показываем кастомную конфигурацию
    document.getElementById('custom-configuration').classList.remove('d-none');
    
    // Инициализируем расчет стоимости
    updateCustomCost();
}

function updateCustomCost() {
    const cpuCores = parseInt(document.getElementById('cpu-cores').value) || 0;
    const ramGB = parseInt(document.getElementById('ram-gb').value) || 0;
    const ssdGB = parseInt(document.getElementById('ssd-gb').value) || 0;
    
    // Рассчитываем стоимость каждого компонента
    const cpuCost = cpuCores * customPrices.cpuPerCore;
    const ramCost = ramGB * customPrices.ramPerGB;
    const ssdCost = ssdGB * customPrices.ssdPerGB;
    
    // Обновляем отображение стоимости
    document.getElementById('cpu-cost').textContent = cpuCost.toLocaleString('ru-RU') + ' ₽/мес';
    document.getElementById('ram-cost').textContent = ramCost.toLocaleString('ru-RU') + ' ₽/мес';
    document.getElementById('ssd-cost').textContent = ssdCost.toLocaleString('ru-RU') + ' ₽/мес';
    
    // Общая стоимость
    const totalCost = cpuCost + ramCost + ssdCost;
    document.getElementById('custom-base-cost').textContent = totalCost.toLocaleString('ru-RU') + ' ₽/мес';
}

function selectCustomConfig() {
    const cpuCores = parseInt(document.getElementById('cpu-cores').value) || 0;
    const ramGB = parseInt(document.getElementById('ram-gb').value) || 0;
    const ssdGB = parseInt(document.getElementById('ssd-gb').value) || 0;
    
    // Обновляем состояние
    calculatorState.configId = 'custom-config';
    calculatorState.category = 'custom';
    calculatorState.options = [];
    calculatorState.services = [];
    
    // Показываем секцию с дополнительными услугами для кастомного тарифа
    showCustomServices();
    
    // Показываем итоговую стоимость
    showTotalCost();
}

function showCustomServices() {
    // Создаем секцию с дополнительными услугами для кастомного тарифа
    const customConfigDiv = document.getElementById('custom-configuration');
    
    // Проверяем, есть ли уже секция с услугами
    let servicesSection = document.getElementById('custom-services');
    if (!servicesSection) {
        servicesSection = document.createElement('div');
        servicesSection.id = 'custom-services';
        servicesSection.className = 'card mb-4';
        servicesSection.innerHTML = `
            <div class="card-header bg-info text-white">
                <h3 class="card-title mb-0">
                    <i class="bi bi-plus-circle me-2"></i>
                    Дополнительные услуги
                </h3>
            </div>
            <div class="card-body">
                <div class="row g-3">
                    <div class="col-md-6">
                        <div class="service-item">
                            <div class="form-check">
                                <input class="form-check-input" type="checkbox" id="custom-service-admin" 
                                       onchange="toggleService('admin', 16000, 'мес', this.checked)">
                                <label class="form-check-label w-100" for="custom-service-admin">
                                    <div class="d-flex justify-content-between align-items-center">
                                        <span>Администрирование</span>
                                        <span class="text-primary fw-bold">16,000 ₽/мес</span>
                                    </div>
                                </label>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="service-item">
                            <div class="form-check">
                                <input class="form-check-input" type="checkbox" id="custom-service-dev" 
                                       onchange="toggleService('dev-1c', 3500, 'час', this.checked)">
                                <label class="form-check-label w-100" for="custom-service-dev">
                                    <div class="d-flex justify-content-between align-items-center">
                                        <span>Доработка 1С</span>
                                        <span class="text-primary fw-bold">3,500 ₽/час</span>
                                    </div>
                                </label>
                            </div>
                            <div id="quantity-dev-1c" class="mt-2" style="display: none;">
                                <div class="d-flex align-items-center">
                                    <label class="form-label me-2 mb-0">Количество часов:</label>
                                    <input type="number" class="form-control quantity-input" min="1" max="100" 
                                           value="${calculatorState.devHours}" 
                                           onchange="updateDevHours(this.value)">
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="service-item">
                            <div class="form-check">
                                <input class="form-check-input" type="checkbox" id="custom-service-srk" 
                                       onchange="toggleService('srk', 7.2, 'ГБ', this.checked)">
                                <label class="form-check-label w-100" for="custom-service-srk">
                                    <div class="d-flex justify-content-between align-items-center">
                                        <span>СРК</span>
                                        <span class="text-primary fw-bold">7.2 ₽/ГБ</span>
                                    </div>
                                </label>
                            </div>
                            <div id="quantity-srk" class="mt-2" style="display: none;">
                                <div class="d-flex align-items-center">
                                    <label class="form-label me-2 mb-0">Объем (ГБ):</label>
                                    <input type="number" class="form-control quantity-input" min="1" max="10000" 
                                           value="${calculatorState.srkQuantity}" 
                                           onchange="updateSrkQuantity(this.value)">
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="service-item">
                            <div class="form-check">
                                <input class="form-check-input" type="checkbox" id="custom-service-router" 
                                       onchange="toggleService('router', 1040, 'мес', this.checked)">
                                <label class="form-check-label w-100" for="custom-service-router">
                                    <div class="d-flex justify-content-between align-items-center">
                                        <span>Виртуальный маршрутизатор</span>
                                        <span class="text-primary fw-bold">1,040 ₽/мес</span>
                                    </div>
                                </label>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Вставляем секцию после кастомной конфигурации
        customConfigDiv.parentNode.insertBefore(servicesSection, customConfigDiv.nextSibling);
    } else {
        servicesSection.classList.remove('d-none');
    }
}