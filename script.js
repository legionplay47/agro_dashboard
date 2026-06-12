let humidity = 72;
let temperature = 28;
const labels = ['08:00','10:00','12:00','14:00','16:00','Ahora'];
const data = [80,72,61,43,35,humidity];

const ctx = document.getElementById('humidityChart').getContext('2d');
const humidityChart = new Chart(ctx, {
  type: 'line',
  data: {
    labels,
    datasets: [{
      label: 'Humedad del suelo (%)',
      data,
      borderColor: '#31e981',
      backgroundColor: 'rgba(49,233,129,.14)',
      fill: true,
      borderWidth: 3,
      tension: 0.35,
      pointRadius: 5,
      pointBackgroundColor: '#31e981'
    }]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: { min: 0, max: 100, ticks: { color: '#dff7e7' }, grid: { color: 'rgba(255,255,255,.08)' } },
      x: { ticks: { color: '#dff7e7' }, grid: { color: 'rgba(255,255,255,.08)' } }
    },
    plugins: { legend: { labels: { color: '#dff7e7' } } }
  }
});

function makeDoughnutChart(id, value, color){
  const element = document.getElementById(id);
  if(!element) return null;

  return new Chart(element.getContext('2d'), {
    type: 'doughnut',
    data: {
      labels: ['Valor', 'Restante'],
      datasets: [{
        data: [value, 100 - value],
        backgroundColor: [color, 'rgba(255,255,255,.09)'],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '68%',
      plugins: { legend: { display: false }, tooltip: { enabled: true } }
    }
  });
}

function makeBarChart(id, value, color){
  const element = document.getElementById(id);
  if(!element) return null;

  return new Chart(element.getContext('2d'), {
    type: 'bar',
    data: {
      labels: ['Antes', 'Con precision'],
      datasets: [{
        data: [100, value],
        backgroundColor: ['rgba(255,255,255,.16)', color],
        borderRadius: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: { display: false, min: 0, max: 100 },
        x: { ticks: { color: '#dff7e7' }, grid: { display: false } }
      },
      plugins: { legend: { display: false }, tooltip: { enabled: true } }
    }
  });
}

const heroHumidityChart = makeDoughnutChart('heroHumidityChart', humidity, '#31e981');
const heroCoverageChart = makeDoughnutChart('heroCoverageChart', 21.1, '#6ee7ff');
const heroWaterChart = makeBarChart('heroWaterChart', 60, '#31e981');
const heroYieldChart = makeDoughnutChart('heroYieldChart', 15, '#ffd166');
const heroSlides = document.querySelectorAll('[data-slide]');
let activeHeroSlide = 0;
let heroCarouselTimer = null;
let heroCarouselMoving = false;

function showHeroSlide(index){
  if(!heroSlides.length) return;
  if(heroCarouselMoving) return;

  heroCarouselMoving = true;
  heroSlides.forEach((slide) => slide.classList.add('is-shifting'));

  setTimeout(() => {
    activeHeroSlide = (index + heroSlides.length) % heroSlides.length;
    heroSlides.forEach((slide, slideIndex) => {
    const offset = (slideIndex - activeHeroSlide + heroSlides.length) % heroSlides.length;
      slide.classList.remove('active','is-center','is-left','is-right','is-far-left','is-far-right');

      if(offset === 0) slide.classList.add('active','is-center');
      if(offset === 1) slide.classList.add('is-right');
      if(offset === 2) slide.classList.add('is-far-right');
      if(offset === heroSlides.length - 1) slide.classList.add('is-left');
      if(offset === heroSlides.length - 2) slide.classList.add('is-far-left');
    });
    heroSlides.forEach((slide) => slide.classList.remove('is-shifting'));
    setTimeout(() => {
      heroCarouselMoving = false;
    }, 950);
  }, 180);
}

function startHeroCarousel(){
  clearInterval(heroCarouselTimer);
  heroCarouselTimer = setInterval(() => {
    showHeroSlide(activeHeroSlide + 1);
  }, 3800);
}

showHeroSlide(0);
startHeroCarousel();

function updateDashboard(value){
  humidity = value;
  temperature = Math.max(24, Math.min(36, Math.round(34 - humidity / 12)));

  document.getElementById('humidity').textContent = humidity + '%';
  document.getElementById('heroHumidity').textContent = humidity + '%';
  document.getElementById('temperature').textContent = temperature + '\u00B0C';

  const status = document.getElementById('soilStatus');
  const irrigation = document.getElementById('irrigation');

  if(humidity < 40){
    status.textContent = 'Suelo seco';
    status.className = 'status danger';
    irrigation.textContent = 'Activar riego';
  } else if(humidity <= 75){
    status.textContent = 'Humedad adecuada';
    status.className = 'status normal';
    irrigation.textContent = 'No activar';
  } else {
    status.textContent = 'Suelo muy humedo';
    status.className = 'status warning';
    irrigation.textContent = 'No activar';
  }

  humidityChart.data.datasets[0].data[5] = humidity;
  humidityChart.update();

  const waterSaving = humidity < 40 ? 50 : humidity <= 75 ? 40 : 30;
  const yieldGain = humidity < 40 ? 10 : humidity <= 75 ? 20 : 12;
  document.getElementById('heroWaterSaving').textContent = waterSaving + '%';
  document.getElementById('heroYield').textContent = yieldGain + '%';

  if(heroHumidityChart){
    heroHumidityChart.data.datasets[0].data = [humidity, 100 - humidity];
    heroHumidityChart.update();
  }
  if(heroWaterChart){
    heroWaterChart.data.datasets[0].data = [100, 100 - waterSaving];
    heroWaterChart.update();
  }
  if(heroYieldChart){
    heroYieldChart.data.datasets[0].data = [yieldGain, 100 - yieldGain];
    heroYieldChart.update();
  }
}

function setScenario(type){
  if(type === 'dry') updateDashboard(32);
  if(type === 'normal') updateDashboard(68);
  if(type === 'wet') updateDashboard(87);
}

const sections = document.querySelectorAll('[data-step]');
const videos = document.querySelectorAll('video');

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if(!entry.isIntersecting) return;

    videos.forEach((video) => {
      if(!entry.target.contains(video)) video.pause();
    });
  });
}, { threshold: 0.55 });

sections.forEach((section) => observer.observe(section));
