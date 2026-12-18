const STORE_KEY = 'fp_sd_quiz_progress_v3';
    const READ_KEY = 'fp_sd_read_topics_v3';
    const THEME_KEY = 'fp_sd_theme_v3';
    const EXERCISE_KEY = 'fp_sd_exercises_v1';

    var currentTopicId = 'sost1';
    var currentFontSize = 16;
    var currentSumFilter = 'all';
    var currentExerciseId = null;
    var qState = { id: null, idx: 0, score: 0, wrongs: [] };

    function getProgress() {
      try { return JSON.parse(localStorage.getItem(STORE_KEY) || '{}'); } catch (e) { return {}; }
    }
    function setProgress(obj) {
      try { localStorage.setItem(STORE_KEY, JSON.stringify(obj)); } catch (e) {}
    }
    function getReadTopics() {
      try { return JSON.parse(localStorage.getItem(READ_KEY) || '{}'); } catch (e) { return {}; }
    }
    function setReadTopics(obj) {
      try { localStorage.setItem(READ_KEY, JSON.stringify(obj)); } catch (e) {}
    }
    function getExerciseProgress() {
      try { return JSON.parse(localStorage.getItem(EXERCISE_KEY) || '{}'); } catch (e) { return {}; }
    }
    function setExerciseProgress(obj) {
      try { localStorage.setItem(EXERCISE_KEY, JSON.stringify(obj)); } catch (e) {}
    }

    function resetAllProgress() {
      try {
        localStorage.removeItem(STORE_KEY);
        localStorage.removeItem(READ_KEY);
        localStorage.removeItem(EXERCISE_KEY);
      } catch (e) {}
      refreshProgressUI();
      renderExercisePicker();
      updateReaderReadButton();
    }

    function applyTheme(mode) {
      const html = document.documentElement;
      const sun = document.getElementById('icon-sun');
      const moon = document.getElementById('icon-moon');
      if (mode === 'dark') {
        html.classList.add('dark');
        if (sun) sun.style.display = 'block';
        if (moon) moon.style.display = 'none';
      } else {
        html.classList.remove('dark');
        if (sun) sun.style.display = 'none';
        if (moon) moon.style.display = 'block';
      }
    }
    function toggleTheme() {
      const next = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
    }

    /* ==================== NAVIGATION ==================== */
    function switchView(viewId) {
      var routes = {
        dashboard: '/',
        modulos: '/modulos/',
        temas: '/temas/',
        resumenes: '/resumenes/',
        esquemas: '/esquemas/',
        flashcards: '/flashcards/',
        chuleta: '/chuleta/',
        ejercicios: '/ejercicios/',
        quizzes: '/quizzes/'
      };
      if (routes[viewId]) window.location.href = window.SITE_BASEURL + routes[viewId];
    }

    function toggleMobileMenu() {
      var m = document.getElementById('mobile-menu');
      if (m) m.classList.toggle('open');
    }

    function openFullTopic(topicId) {
      var id = topicId && FULL_TOPICS[topicId] ? topicId : 'sost1';
      window.location.href = window.SITE_BASEURL + '/temas/?topic=' + encodeURIComponent(id);
    }

    function openSummary(anchorId) {
      window.location.href = window.SITE_BASEURL + '/resumenes/#' + encodeURIComponent(anchorId);
    }

    function openQuiz(quizId) {
      if (QUIZZES[quizId]) {
        window.location.href = window.SITE_BASEURL + '/quizzes/' + encodeURIComponent(quizId) + '/';
      }
    }

    const EXERCISES = {
      sost1: {
        title: 'Diagnóstico de sostenibilidad y ASG',
        module: 'Sostenibilidad · Lección 1',
        prompt: 'Elige una empresa u organización que conozcas. Identifica un impacto ambiental, uno social y uno de gobernanza. Propón un indicador medible para cada impacto y relaciona una de tus propuestas con un ODS. Explica brevemente cómo la organización puede evaluar tanto su impacto en el entorno como los riesgos que la sostenibilidad supone para ella.'
      },
      sost2: {
        title: 'Plan de economía circular',
        module: 'Sostenibilidad · Lección 2',
        prompt: 'Elige un producto de uso cotidiano y plantea cómo rediseñarlo para alargar su vida útil. Aplica al menos tres de las 7R, describe una etapa del ciclo de vida que quieras mejorar y propone un indicador para comprobar si tu plan reduce el impacto ambiental.'
      },
      dig1: {
        title: 'Digitalización de un proceso productivo',
        module: 'Digitalización · Lección 1',
        prompt: 'Imagina un pequeño taller que registra la producción en papel y sufre paradas inesperadas. Describe cómo conectarías los sistemas IT y OT, qué datos recogerías de las máquinas y cómo convertirías esos datos en información útil para prevenir una parada. Incluye una precaución básica de seguridad.'
      },
      dig2: {
        title: 'Diseño de una solución digital segura',
        module: 'Digitalización · Lección 2',
        prompt: 'Diseña una solución para monitorizar en tiempo real una instalación con sensores. Elige dónde procesar los datos (Cloud, Fog, Edge o Mist) y justifica tu decisión según latencia y capacidad. Indica qué servicio cloud usarías si hace falta y dos medidas de ciberseguridad, aplicando el principio Zero Trust.'
      }
    };

    function openExercise(exerciseId) {
      if (!EXERCISES[exerciseId]) return;
      window.location.href = window.SITE_BASEURL + '/ejercicios/?exercise=' + encodeURIComponent(exerciseId);
    }

    function renderExercisePicker() {
      var picker = document.getElementById('exercise-picker');
      if (!picker) return;
      var progress = getExerciseProgress();
      var selectedId = new URLSearchParams(window.location.search).get('exercise');
      var subject = EXERCISES[selectedId] ? (selectedId.indexOf('sost') === 0 ? 'sost' : 'dig') : null;
      var exerciseIds = Object.keys(EXERCISES).filter(function (id) {
        return !subject || id.indexOf(subject) === 0;
      });
      picker.innerHTML = exerciseIds.map(function (id) {
        var exercise = EXERCISES[id];
        var isDone = !!(progress[id] && progress[id].done);
        return '<button class="quiz-selector" onclick="openExercise(\'' + id + '\')">' +
          '<span class="badge ' + (id.indexOf('sost') === 0 ? 'badge-sust' : 'badge-digi') + '">' + exercise.module + '</span>' +
          '<div style="font-weight:800;font-size:0.88rem;margin-top:0.45rem;">' + exercise.title + '</div>' +
          '<div style="font-size:0.74rem;color:var(--text-soft);margin-top:0.2rem;">' + (isDone ? '✓ Completado' : 'Pendiente') + '</div>' +
        '</button>';
      }).join('');
    }

    function renderExercise(exerciseId) {
      var exercise = EXERCISES[exerciseId];
      var box = document.getElementById('exercise-box');
      if (!exercise || !box) return;
      currentExerciseId = exerciseId;
      var progress = getExerciseProgress();
      var saved = progress[exerciseId] || { answer: '', done: false };
      box.innerHTML = '<div class="between"><div><span class="badge ' +
        (exerciseId.indexOf('sost') === 0 ? 'badge-sust' : 'badge-digi') + '">' + exercise.module +
        '</span><h3 style="margin-top:0.55rem;">' + exercise.title + '</h3></div>' +
        '<span class="badge ' + (saved.done ? 'badge-sust' : 'badge-amber') + '">' +
        (saved.done ? 'Completado' : 'Pendiente') + '</span></div>' +
        '<p style="color:var(--text-muted);">' + exercise.prompt + '</p>' +
        '<label for="exercise-answer" style="font-weight:700;">Tu respuesta</label>' +
        '<textarea id="exercise-answer" class="exercise-answer" placeholder="Escribe aquí tus ideas..."></textarea>' +
        '<div class="between"><span id="exercise-save-status" style="font-size:0.78rem;color:var(--text-soft);">Se guarda automáticamente</span>' +
        '<button id="exercise-done-btn" class="btn ' + (exerciseId.indexOf('sost') === 0 ? 'btn-sust' : 'btn-digi') +
        '" onclick="toggleExerciseDone(\'' + exerciseId + '\')">' +
        (saved.done ? 'Marcar como pendiente' : 'Marcar como completado') + '</button></div>';
      var answer = document.getElementById('exercise-answer');
      answer.value = saved.answer || '';
      answer.addEventListener('input', function () {
        saveExerciseAnswer(exerciseId, answer.value);
      });
      updateExerciseCompletionButton();
    }

    function saveExerciseAnswer(exerciseId, answer) {
      var progress = getExerciseProgress();
      var entry = progress[exerciseId] || { answer: '', done: false };
      entry.answer = answer;
      progress[exerciseId] = entry;
      setExerciseProgress(progress);
      var status = document.getElementById('exercise-save-status');
      if (status) status.textContent = 'Respuesta guardada en este dispositivo';
      updateExerciseCompletionButton();
    }

    function updateExerciseCompletionButton() {
      var answer = document.getElementById('exercise-answer');
      var button = document.getElementById('exercise-done-btn');
      if (!answer || !button) return;
      var progress = getExerciseProgress();
      var isDone = !!(progress[currentExerciseId] && progress[currentExerciseId].done);
      button.disabled = !isDone && !answer.value.trim();
    }

    function toggleExerciseDone(exerciseId) {
      var progress = getExerciseProgress();
      var entry = progress[exerciseId] || { answer: '', done: false };
      if (!entry.answer.trim() && !entry.done) return;
      entry.done = !entry.done;
      progress[exerciseId] = entry;
      setExerciseProgress(progress);
      renderExercise(exerciseId);
      renderExercisePicker();
      refreshProgressUI();
    }

    /* ==================== FULL TOPICS DATA ==================== */
    const FULL_TOPICS = {
      sost1: {
        mod: 'sust',
        summaryId: 'res-sost1',
        toc: [
          { id: 's1-1', label: '1. Evolución histórica y Brundtland' },
          { id: 's1-2', label: '2. Los tres pilares y Triple Bottom Line' },
          { id: 's1-3', label: '3. Criterios ASG / ESG e ISR' },
          { id: 's1-4', label: '4. Agenda 2030 y los 17 ODS (5 P)' },
          { id: 's1-5', label: '5. Pacto Verde, Taxonomía y CSRD' },
          { id: 's1-6', label: '6. Greenwashing vs. ecodiseño' }
        ],
        html: `
          <div><span class="badge badge-sust">Sostenibilidad · Tema 1 · Lectura completa</span><h3>Desarrollo Sostenible, Criterios ASG, Agenda 2030 y Marco Normativo</h3></div>
          <section><h4 id="s1-1">1. Evolución histórica e Informe Brundtland</h4>
            <p>Durante gran parte del siglo XX el progreso se midió solo mediante el PIB, ignorando el agotamiento de recursos y la contaminación. Varios hitos cambiaron este enfoque:</p>
            <div class="reader-block"><ul>
              <li><strong>Estocolmo (1972):</strong> Primera gran cumbre de la ONU sobre medio ambiente humano; creó el PNUMA.</li>
              <li><strong>Informe Brundtland (1987):</strong> "Nuestro Futuro Común" definió el desarrollo sostenible como «satisfacer las necesidades del presente sin comprometer las de las generaciones futuras».</li>
              <li><strong>Cumbre de Río (1992):</strong> Impulsó la Agenda 21 y los convenios de Cambio Climático y Biodiversidad.</li>
              <li><strong>Protocolo de Kioto (1997):</strong> Primer acuerdo vinculante para reducir emisiones de gases de efecto invernadero (GEI).</li>
              <li><strong>Acuerdo de París (2015):</strong> Objetivo de limitar el calentamiento por debajo de 2 °C (preferiblemente 1,5 °C).</li>
            </ul></div>
          </section>
          <section><h4 id="s1-2">2. Los tres pilares y Triple Bottom Line</h4>
            <p>La sostenibilidad exige equilibrar los pilares <strong>Ambiental (Planeta)</strong>, <strong>Social (Personas)</strong> y <strong>Económico (Beneficio)</strong>. En la empresa se conoce como la <strong>Triple Cuenta de Resultados (3P)</strong>. De las intersecciones por pares surgen lo <em>vivible</em> (ambiental+social), lo <em>viable</em> (ambiental+económico) y lo <em>equitativo</em> (social+económico).</p>
          </section>
          <section><h4 id="s1-3">3. Criterios ASG / ESG e Inversión Socialmente Responsable</h4>
            <ul>
              <li><strong>Ambiental (A):</strong> Emisiones de carbono, eficiencia energética, renovables, agua y residuos.</li>
              <li><strong>Social (S):</strong> Condiciones laborales, salud y seguridad, igualdad salarial, formación y derechos humanos.</li>
              <li><strong>Gobernanza (G):</strong> Ética, transparencia fiscal, anticorrupción, diversidad en consejos y compliance.</li>
            </ul>
            <p>La <strong>Inversión Socialmente Responsable (ISR)</strong> integra factores ASG junto a la rentabilidad financiera para evaluar el riesgo y valor a largo plazo.</p>
          </section>
          <section><h4 id="s1-4">4. Agenda 2030 y los 17 ODS (las 5 P)</h4>
            <p>Aprobada por la ONU en septiembre de <strong>2015</strong>, reúne <strong>17 ODS y 169 metas</strong> en 5 ejes:</p>
            <div class="reader-block"><ul>
              <li><strong>Personas:</strong> ODS 1 al 5 (pobreza, hambre, salud, educación e igualdad de género).</li>
              <li><strong>Planeta:</strong> ODS 6, 12, 13, 14 y 15 (agua, consumo responsable, clima y ecosistemas).</li>
              <li><strong>Prosperidad:</strong> ODS 7 al 11 (energía limpia, empleo decente, industria, desigualdad y ciudades).</li>
              <li><strong>Paz:</strong> ODS 16 (justicia e instituciones sólidas).</li>
              <li><strong>Alianzas:</strong> ODS 17 (cooperación global).</li>
            </ul></div>
          </section>
          <section><h4 id="s1-5">5. Pacto Verde Europeo, Taxonomía, CSRD y Certificaciones</h4>
            <p>El <strong>Pacto Verde Europeo (2019)</strong> fija la <strong>neutralidad climática en 2050</strong> (-55% en 2030). La <strong>Taxonomía Verde (2020/852)</strong> exige cumplir el principio <strong>DNSH</strong> (no causar perjuicio significativo). La <strong>Directiva CSRD (2022/2464)</strong> obliga a reportar bajo estándares <strong>ESRS</strong> y <strong>doble materialidad</strong>.</p>
            <p>Las normas voluntarias principales son <strong>ISO 14001</strong> (ciclo PDCA), <strong>EMAS</strong> (europea, exige Declaración Ambiental pública), <strong>GRI</strong> (memorias de sostenibilidad) y el <strong>Pacto Mundial de la ONU (10 principios)</strong>.</p>
          </section>
          <section><h4 id="s1-6">6. Greenwashing vs. ecodiseño</h4>
            <p>El <strong>greenwashing</strong> es marketing engañoso que exagera atributos ecológicos sin evidencia verificable. El <strong>ecodiseño</strong>, en cambio, actúa sobre la realidad física del producto desde su fase inicial para reducir su impacto en todo el ciclo de vida.</p>
          </section>
        `
      },
      sost2: {
        mod: 'sust',
        summaryId: 'res-sost2',
        toc: [
          { id: 's2-1', label: '1. Economía Lineal vs. Circular' },
          { id: 's2-2', label: '2. Jerarquía de las 7R' },
          { id: 's2-3', label: '3. Análisis del Ciclo de Vida (ACV)' },
          { id: 's2-4', label: '4. Huellas: Carbono, Hídrica y Ecológica' },
          { id: 's2-5', label: '5. Simbiosis, servitización y colaborativa' },
          { id: 's2-6', label: '6. ISO 14001, EMAS y Ecoetiquetas' }
        ],
        html: `
          <div><span class="badge badge-sust">Sostenibilidad · Tema 2 · Lectura completa</span><h3>Economía Circular, Estrategia de las 7R, ACV y Huellas Ambientales</h3></div>
          <section><h4 id="s2-1">1. Economía Lineal vs. Circular</h4>
            <p>La <strong>economía lineal</strong> sigue la secuencia <em>extraer → producir → usar → tirar</em>, agotando recursos y saturando vertederos. La <strong>economía circular</strong> cierra los ciclos manteniendo productos y materiales en su mayor valor durante el mayor tiempo posible, eliminando residuos desde el diseño y regenerando la naturaleza.</p>
          </section>
          <section><h4 id="s2-2">2. Jerarquía de las 7R</h4>
            <ol>
              <li><strong>Rediseñar:</strong> Ecodiseño desde el inicio.</li>
              <li><strong>Reducir:</strong> Menos materiales, energía y envases.</li>
              <li><strong>Reutilizar:</strong> Usar de nuevo sin transformación industrial.</li>
              <li><strong>Reparar:</strong> Alargar la vida útil frente a la obsolescencia programada o percibida.</li>
              <li><strong>Renovar:</strong> Reacondicionar y actualizar equipos.</li>
              <li><strong>Recuperar:</strong> Rescatar materiales o energía de productos descartados.</li>
              <li><strong>Reciclar:</strong> Última opción, pues requiere energía y proceso industrial.</li>
            </ol>
          </section>
          <section><h4 id="s2-3">3. Análisis del Ciclo de Vida (ACV)</h4>
            <p>Regulado por <strong>ISO 14040/14044</strong>, evalúa impactos en todas las fases. En el modelo lineal es <em>de la cuna a la tumba</em> (Cradle to Grave); en el circular es <em>de la cuna a la cuna</em> (Cradle to Cradle).</p>
          </section>
          <section><h4 id="s2-4">4. Huellas ambientales</h4>
            <ul>
              <li><strong>Huella de Carbono (CO₂e):</strong> <em>Alcance 1</em> (emisiones directas propias), <em>Alcance 2</em> (electricidad comprada), <em>Alcance 3</em> (resto de la cadena de valor).</li>
              <li><strong>Huella Hídrica:</strong> <em>Verde</em> (agua de lluvia), <em>Azul</em> (ríos/acuíferos), <em>Gris</em> (volumen teórico para diluir contaminantes).</li>
              <li><strong>Huella Ecológica:</strong> Superficie biológicamente productiva (hectáreas globales) necesaria para sostener un consumo.</li>
            </ul>
          </section>
          <section><h4 id="s2-5">5. Simbiosis industrial, servitización y economía colaborativa</h4>
            <p>La <strong>simbiosis industrial</strong> conecta empresas para que el residuo de una sea materia prima de otra. La <strong>servitización</strong> ofrece el uso de un producto como servicio (renting) en lugar de vender su propiedad. La <strong>economía colaborativa</strong> comparte bienes infrautilizados mediante plataformas digitales.</p>
          </section>
          <section><h4 id="s2-6">6. Gestión ambiental y ecoetiquetas</h4>
            <p><strong>ISO 14001</strong> sigue el ciclo PDCA y <strong>EMAS</strong> añade la obligación de una Declaración Ambiental pública verificada. Las ecoetiquetas se clasifican en <strong>Tipo I</strong> (ISO 14024, certificada por tercero, ej. Ecolabel UE), <strong>Tipo II</strong> (ISO 14021, autodeclaración) y <strong>Tipo III</strong> (ISO 14025, DAP cuantitativa verificada).</p>
          </section>
        `
      },
      dig1: {
        mod: 'digi',
        summaryId: 'res-dig1',
        toc: [
          { id: 'd1-1', label: '1. Las 4 Revoluciones Industriales' },
          { id: 'd1-2', label: '2. Digitalización vs. Transformación e IT/OT' },
          { id: 'd1-3', label: '3. Economía circular digital y Green IT' },
          { id: 'd1-4', label: '4. Dato, información y conocimiento (DIKW)' },
          { id: 'd1-5', label: '5. Metadatos y trazabilidad' },
          { id: 'd1-6', label: '6. Cultura digital y cambio' }
        ],
        html: `
          <div><span class="badge badge-digi">Digitalización · Tema 1 · Lectura completa</span><h3>Industria 4.0, Convergencia IT/OT, Datos y Metadatos</h3></div>
          <section><h4 id="d1-1">1. Evolución de las Revoluciones Industriales</h4>
            <ul>
              <li><strong>1.ª (s. XVIII):</strong> Máquina de vapor y carbón.</li>
              <li><strong>2.ª (s. XIX):</strong> Electricidad, petróleo y producción en cadena.</li>
              <li><strong>3.ª (1970+):</strong> Electrónica, informática y PLC.</li>
              <li><strong>4.ª (Industria 4.0):</strong> Sistemas ciberfísicos (CPS), IoT, Cloud, Big Data e IA.</li>
            </ul>
          </section>
          <section><h4 id="d1-2">2. Digitalización vs. Transformación e IT vs. OT</h4>
            <p><strong>Digitalizar</strong> es pasar soporte físico a digital (escanear PDFs). <strong>Transformar digitalmente</strong> es rediseñar cultura, procesos y modelo de negocio. La <strong>convergencia IT/OT</strong> une las tecnologías de la información (IT: ERP, CRM, Cloud) con las de operación en planta (OT: sensores, PLC, robótica).</p>
          </section>
          <section><h4 id="d1-3">3. Sostenibilidad digital (Green IT)</h4>
            <p>La digitalización apoya la economía circular mediante trazabilidad, gemelos digitales y eficiencia logística. A la vez, <strong>Green IT</strong> busca reducir el consumo de los centros de datos y evitar basura electrónica (<em>e-waste</em>).</p>
          </section>
          <section><h4 id="d1-4">4. Pirámide DIKW</h4>
            <ul>
              <li><strong>Dato:</strong> Cifra o hecho bruto sin contexto (<code>38,5</code>).</li>
              <li><strong>Información:</strong> Dato con contexto (<code>Temperatura del servidor: 38,5 °C</code>).</li>
              <li><strong>Conocimiento:</strong> Análisis aplicado para decidir (<code>Activar refrigeración auxiliar</code>).</li>
              <li><strong>Sabiduría:</strong> Estrategia a largo plazo.</li>
            </ul>
          </section>
          <section><h4 id="d1-5">5. Metadatos, OCR y RPA</h4>
            <p>Los <strong>metadatos</strong> son «datos sobre los datos» (descriptivos, estructurales y administrativos). El <strong>OCR</strong> extrae texto editable de imágenes o PDFs escaneados, y el <strong>RPA</strong> automatiza tareas repetitivas basadas en reglas mediante bots de software.</p>
          </section>
          <section><h4 id="d1-6">6. Cultura digital y resistencia al cambio</h4>
            <p>Superar la resistencia al cambio requiere comunicación clara, formación continua (<em>upskilling</em> y <em>reskilling</em>) y liderazgo orientado a la colaboración basada en datos.</p>
          </section>
        `
      },
      dig2: {
        mod: 'digi',
        summaryId: 'res-dig2',
        toc: [
          { id: 'd2-1', label: '1. IoT e IIoT' },
          { id: 'd2-2', label: '2. Cloud Computing (IaaS, PaaS, SaaS)' },
          { id: 'd2-3', label: '3. Cloud → Fog → Edge → Mist' },
          { id: 'd2-4', label: '4. Redes 5G, Big Data (5 V) e IA' },
          { id: 'd2-5', label: '5. Blockchain, XR, 3D y Gemelos Digitales' },
          { id: 'd2-6', label: '6. Ciberseguridad (CIA, Zero Trust y RGPD)' }
        ],
        html: `
          <div><span class="badge badge-digi">Digitalización · Tema 2 · Lectura completa</span><h3>Tecnologías Habilitadoras Digitales (THD), Cloud, IA y Ciberseguridad</h3></div>
          <section><h4 id="d2-1">1. Internet de las Cosas (IoT e IIoT)</h4>
            <p><strong>IoT</strong> conecta objetos cotidianos mediante sensores e Internet. <strong>IIoT</strong> lo aplica a entornos industriales críticos para mantenimiento predictivo, trazabilidad y eficiencia energética.</p>
          </section>
          <section><h4 id="d2-2">2. Cloud Computing</h4>
            <ul>
              <li><strong>IaaS:</strong> Infraestructura virtual (servidores, redes, almacenamiento).</li>
              <li><strong>PaaS:</strong> Plataforma y entorno listo para programar y desplegar apps.</li>
              <li><strong>SaaS:</strong> Software terminado listo para usar en el navegador (ej. Google Workspace).</li>
            </ul>
          </section>
          <section><h4 id="d2-3">3. Arquitecturas distribuidas</h4>
            <p><strong>Cloud</strong> (máxima capacidad, mayor latencia) → <strong>Fog</strong> (gateways/red local en planta) → <strong>Edge</strong> (borde del dispositivo/router) → <strong>Mist</strong> (procesado ultraligero en el propio sensor, latencia mínima).</p>
          </section>
          <section><h4 id="d2-4">4. 5G, Big Data (5 V) e Inteligencia Artificial</h4>
            <p>El <strong>5G</strong> se apoya en <strong>eMBB</strong> (alta velocidad), <strong>URLLC</strong> (latencia ultrabaja) y <strong>mMTC</strong> (conectividad masiva IoT). El <strong>Big Data</strong> se define por las <strong>5 V</strong>: Volumen, Velocidad, Variedad, Veracidad y Valor. La <strong>IA</strong> abarca <em>Machine Learning</em> (supervisado, no supervisado y refuerzo), <em>Deep Learning</em> (redes neuronales profundas) e <em>IA generativa</em>.</p>
          </section>
          <section><h4 id="d2-5">5. Blockchain, XR, Impresión 3D y Gemelos Digitales</h4>
            <p><strong>Blockchain</strong> es un registro distribuido e inmutable con <em>smart contracts</em>. <strong>XR</strong> engloba RV, RA y RM. La <strong>impresión 3D</strong> fabrica capa a capa reduciendo desperdicio. Los <strong>gemelos digitales</strong> son réplicas virtuales dinámicas para simular y prevenir fallos.</p>
          </section>
          <section><h4 id="d2-6">6. Ciberseguridad y RGPD</h4>
            <p>La <strong>tríada CIA</strong> garantiza <strong>Confidencialidad</strong>, <strong>Integridad</strong> y <strong>Disponibilidad</strong>. Amenazas clave: <strong>Phishing</strong> (engaño para robar claves) y <strong>Ransomware</strong> (cifrado para pedir rescate). Defensas esenciales: <strong>Zero Trust</strong> (verificar siempre cada acceso), MFA, copias 3-2-1 y cumplimiento del <strong>RGPD</strong>.</p>
          </section>
        `
      }
    };

    function renderFullTopic(topicId) {
      if (!FULL_TOPICS[topicId]) return;
      currentTopicId = topicId;
      var t = FULL_TOPICS[topicId];

      document.querySelectorAll('.reader-tab').forEach(function (btn) {
        btn.classList.remove('active-sust', 'active-digi');
      });
      var activeTab = document.getElementById('rtab-' + topicId);
      if (activeTab) activeTab.classList.add(t.mod === 'sust' ? 'active-sust' : 'active-digi');

      var tocEl = document.getElementById('reader-toc');
      if (tocEl) {
        tocEl.innerHTML = t.toc.map(function (item) {
          return '<li><a class="toc-link" href="#' + item.id + '">' + item.label + '</a></li>';
        }).join('');
      }

      var contentEl = document.getElementById('reader-content');
      if (contentEl) {
        contentEl.innerHTML = t.html;
        contentEl.style.fontSize = currentFontSize + 'px';
      }

      var qBtn = document.getElementById('reader-jump-quiz');
      if (qBtn) qBtn.className = 'btn btn-sm ' + (t.mod === 'sust' ? 'btn-sust' : 'btn-digi');

      updateReaderReadButton();
    }

    function toggleToc() {
      var toc = document.getElementById('reader-toc');
      var chev = document.getElementById('toc-chevron');
      if (!toc) return;
      var collapsed = toc.classList.toggle('collapsed');
      if (chev) chev.style.transform = collapsed ? 'rotate(-90deg)' : 'rotate(0deg)';
    }

    function changeFontSize(delta) {
      if (delta === 0) currentFontSize = 16;
      else currentFontSize = Math.max(13, Math.min(22, currentFontSize + delta * 2));
      var contentEl = document.getElementById('reader-content');
      if (contentEl) contentEl.style.fontSize = currentFontSize + 'px';
    }

    function toggleMarkRead(topicId) {
      var id = topicId || currentTopicId;
      var reads = getReadTopics();
      reads[id] = !reads[id];
      setReadTopics(reads);
      updateReaderReadButton();
      refreshProgressUI();
    }

    function updateReaderReadButton() {
      var btn = document.getElementById('reader-read-btn');
      if (!btn) return;
      var isRead = !!getReadTopics()[currentTopicId];
      btn.classList.toggle('is-read', isRead);
      btn.textContent = isRead ? '✓ Tema leído' : 'Marcar como leído';
    }

    function jumpFromReader(dest) {
      var t = FULL_TOPICS[currentTopicId];
      if (!t) return;
      if (dest === 'summary') openSummary(t.summaryId);
      else if (dest === 'svg') switchView('esquemas');
      else if (dest === 'quiz') openQuiz(currentTopicId);
    }

    /* ==================== SUMMARIES FILTER ==================== */
    function setSumFilter(mod) {
      currentSumFilter = mod;
      document.querySelectorAll('.sum-filter').forEach(function (btn) {
        btn.className = btn.getAttribute('data-filter') === mod
          ? 'btn btn-primary btn-sm sum-filter'
          : 'btn btn-outline btn-sm sum-filter';
      });
      filterSummaries();
    }
    function filterSummaries() {
      var inp = document.getElementById('sum-search');
      var q = inp ? inp.value.trim().toLowerCase() : '';
      document.querySelectorAll('.summary-article').forEach(function (art) {
        var matchMod = currentSumFilter === 'all' || art.getAttribute('data-mod') === currentSumFilter;
        var matchTxt = !q || art.innerText.toLowerCase().indexOf(q) !== -1;
        art.style.display = (matchMod && matchTxt) ? '' : 'none';
      });
    }

    /* ==================== FLASHCARDS (16) ==================== */
    const FLASHCARDS = [
      { mod: 'sust', tag: 'Sost. T1', q: '¿Qué documento y año acuñaron la definición clásica de desarrollo sostenible?', a: 'El Informe Brundtland ("Nuestro Futuro Común") de la ONU, publicado en 1987.' },
      { mod: 'sust', tag: 'Sost. T1', q: '¿Qué es la Triple Cuenta de Resultados (3P)?', a: 'Evaluar a la empresa en People (Social), Planet (Ambiental) y Profit (Económico).' },
      { mod: 'sust', tag: 'Sost. T1', q: '¿Qué principio exige la Taxonomía Verde Europea?', a: 'El principio DNSH: no causar un perjuicio significativo a otros objetivos ambientales.' },
      { mod: 'sust', tag: 'Sost. T1', q: '¿Qué es la doble materialidad de la CSRD?', a: 'Reportar cómo la sostenibilidad afecta a la empresa y cómo la empresa impacta en el entorno.' },
      { mod: 'sust', tag: 'Sost. T2', q: '¿Cuál es el orden jerárquico de las 7R?', a: 'Rediseñar, Reducir, Reutilizar, Reparar, Renovar, Recuperar y Reciclar.' },
      { mod: 'sust', tag: 'Sost. T2', q: '¿Obsolescencia programada vs. percibida?', a: 'Programada: límite técnico. Percibida: modas/marketing hacen parecer viejo algo que funciona.' },
      { mod: 'sust', tag: 'Sost. T2', q: '¿Alcances 1, 2 y 3 de la huella de carbono?', a: '1: directas. 2: electricidad comprada. 3: resto de la cadena de valor.' },
      { mod: 'sust', tag: 'Sost. T2', q: '¿Ecoetiqueta Tipo I, II y III?', a: 'I: externa (Ecolabel). II: autodeclaración. III: DAP cuantitativa verificada.' },
      { mod: 'digi', tag: 'Digi. T1', q: '¿Qué une la convergencia IT/OT?', a: 'IT (software, ERP, Cloud) con OT (maquinaria, sensores, PLC y control de planta).' },
      { mod: 'digi', tag: 'Digi. T1', q: '¿Dato vs. información vs. conocimiento?', a: 'Dato: bruto. Información: con contexto. Conocimiento: análisis aplicado para decidir.' },
      { mod: 'digi', tag: 'Digi. T1', q: '¿Para qué sirve la tecnología OCR?', a: 'Extraer texto editable de imágenes o documentos escaneados.' },
      { mod: 'digi', tag: 'Digi. T1', q: '¿Qué es un Gemelo Digital?', a: 'Réplica virtual en tiempo real de un activo físico para simular y prevenir fallos.' },
      { mod: 'digi', tag: 'Digi. T2', q: '¿Qué capa procesa con menor latencia?', a: 'Mist Computing, directamente en el sensor o microcontrolador.' },
      { mod: 'digi', tag: 'Digi. T2', q: '¿Pilares del 5G: eMBB, URLLC y mMTC?', a: 'eMBB: velocidad. URLLC: latencia ultrabaja. mMTC: densidad masiva IoT.' },
      { mod: 'digi', tag: 'Digi. T2', q: '¿Qué es Zero Trust?', a: 'No confiar por defecto ni dentro de la red; verificar siempre identidad y acceso.' },
      { mod: 'digi', tag: 'Digi. T2', q: '¿Cuáles son las 5 V del Big Data?', a: 'Volumen, Velocidad, Variedad, Veracidad y Valor.' }
    ];

    function renderFlashcards(filter) {
      document.querySelectorAll('.fc-filter').forEach(function (btn) {
        btn.className = btn.getAttribute('data-filter') === filter
          ? 'btn btn-primary btn-sm fc-filter'
          : 'btn btn-outline btn-sm fc-filter';
      });
      var grid = document.getElementById('flashcards-grid');
      if (!grid) return;
      var items = filter === 'all' ? FLASHCARDS : FLASHCARDS.filter(function (c) { return c.mod === filter; });
      grid.innerHTML = items.map(function (c) {
        return '<div class="flip-card" onclick="this.classList.toggle(\'flipped\')">' +
          '<div class="flip-inner">' +
            '<div class="flip-face flip-front">' +
              '<span class="badge ' + (c.mod === 'sust' ? 'badge-sust' : 'badge-digi') + '" style="align-self:flex-start;">' + c.tag + '</span>' +
              '<p style="font-weight:700;font-size:0.95rem;">' + c.q + '</p>' +
              '<span style="font-size:0.72rem;color:var(--text-soft);">Pulsa para girar ↻</span>' +
            '</div>' +
            '<div class="flip-face flip-back ' + c.mod + '">' +
              '<span style="font-size:0.7rem;font-weight:800;text-transform:uppercase;opacity:0.85;">Respuesta</span>' +
              '<p style="font-size:0.9rem;font-weight:600;line-height:1.45;">' + c.a + '</p>' +
              '<span style="font-size:0.72rem;opacity:0.8;">Pulsa para volver</span>' +
            '</div>' +
          '</div>' +
        '</div>';
      }).join('');
    }

    /* ==================== CHULETA ==================== */
    const CHULETA = [
      { t: 'Brundtland (1987) vs. Agenda 2030 (2015)', b: 'Informe Brundtland (1987) define el desarrollo sostenible. Agenda 2030 (2015) establece los 17 ODS y 169 metas.' },
      { t: 'ISO 14001 vs. EMAS', b: 'Ambos voluntarios. ISO 14001 es internacional (ciclo PDCA). EMAS es europeo y exige Declaración Ambiental pública verificada.' },
      { t: 'Huella Hídrica Verde, Azul y Gris', b: 'Verde = lluvia. Azul = ríos/acuíferos. Gris = volumen teórico para diluir contaminantes.' },
      { t: 'Ecoetiquetas Tipo I, II y III', b: 'Tipo I (certificada externa). Tipo II (autodeclaración). Tipo III (DAP cuantitativa verificada).' },
      { t: 'Digitalizar vs. Transformar Digitalmente', b: 'Digitalizar = pasar papel a PDF. Transformar = rediseñar procesos, cultura y modelo de negocio.' },
      { t: 'IaaS vs. PaaS vs. SaaS', b: 'IaaS: servidores/redes. PaaS: entorno para programar. SaaS: app lista para usar.' },
      { t: 'Phishing vs. Ransomware vs. Zero Trust', b: 'Phishing roba claves engañando. Ransomware cifra archivos pidiendo rescate. Zero Trust verifica siempre cada acceso.' }
    ];

    function renderChuleta() {
      var box = document.getElementById('chuleta-list');
      if (!box) return;
      box.innerHTML = CHULETA.map(function (item, i) {
        return '<div class="bento acc-item">' +
          '<button class="acc-btn" onclick="this.parentElement.classList.toggle(\'open\')">' +
            '<span>' + (i + 1) + '. ' + item.t + '</span>' +
            '<svg class="acc-chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>' +
          '</button>' +
          '<div class="acc-body"><div class="acc-inner">' + item.b + '</div></div>' +
        '</div>';
      }).join('');
    }

    /* ==================== QUIZZES (60 PREGUNTAS) ==================== */
    const QUIZZES = {
      sost1: {
        title: 'Sostenibilidad T1: Desarrollo, ASG y Normativa', mod: 'sust',
        questions: [
          { q: '¿Qué documento de la ONU de 1987 definió clásicamente el desarrollo sostenible?', o: ['Protocolo de Kioto', 'Informe Brundtland ("Nuestro Futuro Común")', 'Agenda 2030', 'Acuerdo de París'], a: 1, e: 'El Informe Brundtland (1987) acuñó la definición clásica de desarrollo sostenible.' },
          { q: '¿Cuáles son los tres pilares clásicos del desarrollo sostenible?', o: ['Tecnológico, político y ambiental', 'Económico, social y ambiental', 'Industrial, financiero y digital', 'Ecológico, fiscal y energético'], a: 1, e: 'Equilibrio entre los pilares económico, social y ambiental.' },
          { q: '¿Qué representa la Triple Cuenta de Resultados (3P)?', o: ['Tres impuestos', 'People, Planet y Profit', 'Tres auditorías', 'Tres trimestres'], a: 1, e: 'Mide el impacto social, ambiental y económico.' },
          { q: 'En ASG (ESG), ¿a qué corresponde la "G"?', o: ['Globalización', 'Gestión de residuos', 'Gobernanza', 'Garantía'], a: 2, e: 'Ética, transparencia, consejo y prevención de la corrupción.' },
          { q: '¿Qué es la Inversión Socialmente Responsable (ISR)?', o: ['Solo empresas públicas', 'Integrar criterios ASG junto a rentabilidad financiera', 'Donar todo el beneficio', 'Evitar tecnología'], a: 1, e: 'Evalúa rendimiento financiero e impacto ASG.' },
          { q: '¿Año de la Agenda 2030 y número de ODS?', o: ['2010, 12 ODS', '2015, 17 ODS', '2019, 20 ODS', '2020, 15 ODS'], a: 1, e: 'Aprobada en septiembre de 2015 con 17 ODS y 169 metas.' },
          { q: '¿Meta de neutralidad climática del Pacto Verde Europeo?', o: ['2030', '2050', '2040', '2028'], a: 1, e: 'Emisiones netas cero en 2050 (-55% en 2030).' },
          { q: '¿Principio clave de la Taxonomía Verde Europea?', o: ['Libre mercado', 'DNSH (no causar perjuicio significativo)', 'Máxima rentabilidad', 'Anonimato fiscal'], a: 1, e: 'Do No Significant Harm respecto al resto de objetivos.' },
          { q: '¿Qué introduce la Directiva CSRD (2022/2464)?', o: ['Elimina informes', 'Obliga a reportar con doble materialidad', 'Solo bancos centrales', 'Omite emisiones'], a: 1, e: 'Informes verificados según normas ESRS.' },
          { q: '¿Qué son los estándares GRI?', o: ['Seguridad eléctrica', 'Marco internacional para memorias de sostenibilidad', 'Índice bursátil', 'Impuesto'], a: 1, e: 'Estándar voluntario más extendido para reporte ASG.' },
          { q: '¿En qué se basa el Pacto Mundial de la ONU?', o: ['10 principios sobre DDHH, trabajo, medio ambiente y anticorrupción', 'Aranceles', 'Prohibir comercio', 'Certificar colegios'], a: 0, e: 'Global Compact (2000) establece 10 principios universales.' },
          { q: '¿Qué práctica se conoce como Greenwashing?', o: ['Limpiar placas', 'Marketing engañoso aparentando sostenibilidad', 'ISO 14001', 'Energía eólica'], a: 1, e: 'Blanqueamiento ecológico sin respaldo real.' },
          { q: '¿Principio de las ecotaxes?', o: ['Quien más produce menos paga', 'Quien contamina, paga', 'El consumidor nunca paga', 'Subvencionar residuo'], a: 1, e: 'Internaliza los costes ambientales.' },
          { q: '¿Qué normas desarrollan la Directiva CSRD?', o: ['ISO 9001', 'ESRS', 'HTML5', 'GAAP'], a: 1, e: 'Normas Europeas de Información sobre Sostenibilidad.' },
          { q: '¿Qué es una memoria de sostenibilidad?', o: ['Solo balance contable', 'Informe transparente del desempeño ASG', 'Folleto publicitario', 'Solo con multas'], a: 1, e: 'Rinde cuentas ante los grupos de interés.' }
        ]
      },
      sost2: {
        title: 'Sostenibilidad T2: Circular, 7R, Huellas e ISO', mod: 'sust',
        questions: [
          { q: '¿Secuencia de la Economía Lineal?', o: ['Ecodiseño→Usar→Reciclar', 'Extraer→Producir→Usar→Tirar', 'Reducir→Reparar→Renovar', 'Alquilar→Compartir→Recuperar'], a: 1, e: 'Modelo de flujo abierto.' },
          { q: '¿Último lugar en la jerarquía de las 7R?', o: ['Rediseñar', 'Reutilizar', 'Reparar', 'Reciclar'], a: 3, e: 'Reciclar consume energía y va al final.' },
          { q: '¿En qué consiste el ecodiseño?', o: ['Pintar verde el envase', 'Integrar criterios ambientales desde el diseño inicial', 'Publicidad eco', 'Solo plástico'], a: 1, e: 'Reduce impactos antes de fabricar.' },
          { q: '¿Obsolescencia programada vs. percibida?', o: ['Iguales', 'Programada: límite técnico; percibida: moda/marketing', 'Percibida rompe hardware', 'Programada es clima'], a: 1, e: 'La percibida desecha productos aún funcionales.' },
          { q: '¿Qué es la simbiosis industrial?', o: ['Fusionar bancos', 'El residuo de una empresa es materia prima de otra', 'Subir precios', 'Maquinaria idéntica'], a: 1, e: 'Cierra ciclos entre empresas cercanas.' },
          { q: '¿Qué define la servitización?', o: ['Un solo uso', 'Ofrecer el uso/servicio en lugar de vender la propiedad', 'Sin atención', 'Exportar residuo'], a: 1, e: 'Producto como servicio (renting).' },
          { q: '¿Enfoque del ACV circular?', o: ['Cuna a tumba', 'Cuna a cuna (Cradle to Cradle)', 'Almacén a vertedero', 'Solo venta'], a: 1, e: 'Los materiales vuelven a entrar al ciclo.' },
          { q: '¿Qué mide el Alcance 1 de carbono?', o: ['Electricidad comprada', 'Emisiones directas propias', 'Viajes en avión', 'Uso cliente'], a: 1, e: 'Flota y calderas propias.' },
          { q: '¿Qué mide el Alcance 2 de carbono?', o: ['Combustión propia', 'Electricidad, calor o vapor comprados', 'Proveedores', 'Hogares'], a: 1, e: 'Energía adquirida a redes externas.' },
          { q: '¿Huella hídrica de agua de lluvia?', o: ['Azul', 'Gris', 'Verde', 'Negra'], a: 2, e: 'Verde = lluvia; azul = ríos/acuíferos; gris = diluir contaminantes.' },
          { q: '¿Qué mide la Huella Ecológica?', o: ['Plástico en el mar', 'Superficie productiva necesaria para sostener un consumo', 'Voltaje', 'Agua embotellada'], a: 1, e: 'Se expresa en hectáreas globales (hag).' },
          { q: '¿Ciclo de ISO 14001?', o: ['SWOT', 'PDCA (Plan-Do-Check-Act)', 'FIFO', 'HTML'], a: 1, e: 'Mejora continua.' },
          { q: '¿Requisito adicional de EMAS frente a ISO 14001?', o: ['Obligatorio', 'Declaración Ambiental pública verificada', 'Prohíbe reciclar', 'Solo América'], a: 1, e: 'Esquema europeo más exigente.' },
          { q: '¿Ecoetiqueta Tipo I (ISO 14024)?', o: ['Autodeclaración', 'Certificada por tercero independiente (Ecolabel)', 'Sin criterios', 'Solo precio'], a: 1, e: 'Evaluación multicriterio externa.' },
          { q: '¿Ecoetiqueta Tipo III o DAP (ISO 14025)?', o: ['Eslogan', 'Datos cuantitativos verificados', 'Sin valor legal', 'Impuesto'], a: 1, e: 'Similar a una etiqueta nutricional.' }
        ]
      },
      dig1: {
        title: 'Digitalización T1: Industria 4.0 y Datos', mod: 'digi',
        questions: [
          { q: '¿Innovación de la 1.ª Revolución Industrial?', o: ['Electricidad', 'Máquina de vapor y carbón', 'PLC', 'IA'], a: 1, e: 'Finales del s. XVIII.' },
          { q: '¿Innovación de la 2.ª Revolución Industrial?', o: ['Nube', 'Electricidad y producción en cadena', '5G', '3D'], a: 1, e: 'Finales del s. XIX.' },
          { q: '¿Qué introduce la 3.ª Revolución Industrial?', o: ['Electrónica, informática y PLC', 'Telares manuales', 'Blockchain', 'Carbón'], a: 0, e: 'Automatización programable.' },
          { q: '¿Qué caracteriza a la Industria 4.0?', o: ['Hidráulica', 'CPS, IoT, IA y fábricas conectadas', 'Sin software', 'Solo papel'], a: 1, e: 'Integración físico-digital en tiempo real.' },
          { q: '¿Qué son los CPS?', o: ['Archivadores', 'Sistemas ciberfísicos con sensores y actuadores', 'Dibujo', 'Correos'], a: 1, e: 'Núcleo de la Industria 4.0.' },
          { q: '¿Convergencia IT/OT?', o: ['Robots por personas', 'Integrar IT (oficina/datos) con OT (planta/PLC)', 'Cambiar luz', 'Navegadores'], a: 1, e: 'Une negocio y producción.' },
          { q: '¿Digitalizar vs. transformar digitalmente?', o: ['Sinónimos', 'Digitalizar pasa a digital; transformar rediseña modelo y cultura', 'Comprar impresoras', 'Digitalizar es más complejo'], a: 1, e: 'La transformación afecta a la estrategia.' },
          { q: '¿Qué es un dato?', o: ['Decisión', 'Valor bruto sin contexto', 'Informe anual', 'Ley'], a: 1, e: 'Base de la pirámide DIKW.' },
          { q: '¿Qué es el conocimiento?', o: ['Archivo vacío', 'Información analizada para tomar decisiones', 'Copia de seguridad', 'Número'], a: 1, e: 'Permite actuar con criterio.' },
          { q: '¿Qué es un metadato?', o: ['Virus', 'Un dato sobre el dato', 'Contraseña', 'Red social'], a: 1, e: 'Descriptivos, estructurales y administrativos.' },
          { q: '¿Tecnología para extraer texto de imágenes/PDFs?', o: ['OCR', '5G', 'Blockchain', 'CSS'], a: 0, e: 'Reconocimiento Óptico de Caracteres.' },
          { q: '¿Función de RPA?', o: ['Ensamblar coches', 'Bots que automatizan tareas administrativas repetitivas', 'Logotipos', 'Cables'], a: 1, e: 'Sigue reglas fijas entre aplicaciones.' },
          { q: '¿Qué es un gemelo digital?', o: ['Dos PCs', 'Réplica virtual en tiempo real de un activo físico', 'Correo duplicado', 'Servidor papel'], a: 1, e: 'Permite simular y prever averías.' },
          { q: '¿Digitalización en economía circular?', o: ['Más e-waste', 'Trazabilidad, mantenimiento predictivo y eficiencia', 'Más papel', 'Sin reciclaje'], a: 1, e: 'Alarga la vida útil de los recursos.' },
          { q: '¿Objetivo de Green IT?', o: ['Sin Internet', 'Reducir energía de centros de datos y e-waste', 'Imprimir correos', 'Móvil nuevo al año'], a: 1, e: 'Sostenibilidad digital.' }
        ]
      },
      dig2: {
        title: 'Digitalización T2: THD, Cloud, IA y Seguridad', mod: 'digi',
        questions: [
          { q: '¿Qué significa THD?', o: ['Tecnologías Habilitadoras Digitales', 'Transferencia Hidráulica', 'TV Alta Densidad', 'Hardware Diario'], a: 0, e: 'Impulsan la transformación digital.' },
          { q: '¿Capa con MENOR latencia?', o: ['Cloud', 'Fog', 'Edge', 'Mist'], a: 3, e: 'Mist procesa directamente en el sensor.' },
          { q: '¿Característica del Cloud Computing?', o: ['Sin Internet', 'Servidores remotos escalables bajo demanda', 'Solo sensores', 'Latencia cero'], a: 1, e: 'Alta capacidad con mayor latencia.' },
          { q: '¿Modelo cloud con app lista para usar?', o: ['IaaS', 'PaaS', 'SaaS', 'LAN'], a: 2, e: 'Software as a Service.' },
          { q: '¿Qué ofrece PaaS?', o: ['Portátiles', 'Entorno para desarrollar y desplegar apps', 'Hojas de cálculo', 'Fibra'], a: 1, e: 'Platform as a Service.' },
          { q: '¿5G orientado a latencia ultrabaja?', o: ['eMBB', 'URLLC', 'mMTC', 'HTTP'], a: 1, e: 'Ultra-Reliable Low-Latency Communications.' },
          { q: '¿5G para millones de sensores IoT?', o: ['eMBB', 'URLLC', 'mMTC', 'SMTP'], a: 2, e: 'Massive Machine Type Communications.' },
          { q: '¿Diferencia entre IoT e IIoT?', o: ['Ninguna', 'IIoT aplica IoT a entornos industriales críticos', 'IoT es fábricas', 'IIoT sin sensores'], a: 1, e: 'Mayor fiabilidad y seguridad.' },
          { q: '¿NO forma parte de las 5 V del Big Data?', o: ['Volumen', 'Velocidad', 'Veracidad', 'Ventilación'], a: 3, e: 'Volumen, Velocidad, Variedad, Veracidad y Valor.' },
          { q: '¿Subcampo de IA con redes neuronales profundas?', o: ['Deep Learning', 'OCR', '3D', 'VPN'], a: 0, e: 'Aprende representaciones complejas.' },
          { q: '¿Propiedad clave de Blockchain?', o: ['Modificable', 'Distribuido, descentralizado e inmutable', 'Servidor único', 'Solo fotos'], a: 1, e: 'Trazabilidad sin intermediario central.' },
          { q: '¿Qué son los smart contracts?', o: ['Papel especial', 'Programas autoejecutables al cumplirse condiciones', 'Anuncios', 'Correos'], a: 1, e: 'Automatizan acuerdos en blockchain.' },
          { q: '¿Tríada CIA de ciberseguridad?', o: ['Calidad, Innovación, Ahorro', 'Confidencialidad, Integridad, Disponibilidad', 'Control, Identidad, Acceso', 'Cloud, IoT, Auto'], a: 1, e: 'Tres pilares de la seguridad de la información.' },
          { q: '¿Ataque que cifra archivos y pide rescate?', o: ['Phishing', 'Ransomware', 'Spam', 'Cookie'], a: 1, e: 'Secuestro digital de sistemas.' },
          { q: '¿Modelo Zero Trust?', o: ['Confiar en red interna', 'No confiar por defecto y verificar siempre', 'Sin claves', 'Apagar servidores'], a: 1, e: 'Verificación continua de identidad y permisos.' }
        ]
      }
    };

    const ADDITIONAL_QUIZZES = {
      'sost1-extra': {
        title: 'Sostenibilidad T1: Sistema productivo',
        mod: 'sust',
        file: 'sost1-extra.json'
      },
      'sost2-extra': {
        title: 'Sostenibilidad T2: Retos ambientales y sociales',
        mod: 'sust',
        file: 'sost2-extra.json'
      },
      'dig1-extra': {
        title: 'Digitalización T1: Evolución de la economía',
        mod: 'digi',
        file: 'dig1-extra.json'
      },
      'dig2-extra': {
        title: 'Digitalización T2: Sistemas en la nube',
        mod: 'digi',
        file: 'dig2-extra.json'
      }
    };

    function loadAdditionalQuiz(quizId) {
      var config = ADDITIONAL_QUIZZES[quizId];
      var box = document.getElementById('quiz-box');
      var url = window.SITE_BASEURL + '/assets/data/quizzes/' + config.file;

      fetch(url).then(function (response) {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.json();
      }).then(function (data) {
        if (!Array.isArray(data.questions) || data.questions.length < 15) {
          throw new Error('El banco debe contener al menos 15 preguntas.');
        }
        data.questions.forEach(function (item) {
          if (!item || typeof item.q !== 'string' || !Array.isArray(item.o) ||
              item.o.length < 2 || item.o.length > 4 ||
              !Number.isInteger(item.a) || item.a < 0 || item.a >= item.o.length ||
              typeof item.e !== 'string' ||
              item.o.some(function (option) { return typeof option !== 'string'; })) {
            throw new Error('El banco contiene una pregunta con formato no válido.');
          }
        });

        var questions = data.questions.slice();
        for (var i = questions.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var question = questions[i];
          questions[i] = questions[j];
          questions[j] = question;
        }
        QUIZZES[quizId] = {
          title: config.title,
          mod: config.mod,
          questions: questions.slice(0, 15)
        };
        startQuiz(quizId);
      }).catch(function (error) {
        console.error('No se pudo cargar el cuestionario ' + quizId + ':', error);
        if (box) box.textContent = 'No se pudo cargar este cuestionario. Comprueba tu conexión e inténtalo de nuevo.';
      });
    }

    function escapeQuizText(value) {
      return String(value).replace(/[&<>"']/g, function (character) {
        return {
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#39;'
        }[character];
      });
    }

    function startQuiz(quizId) {
      if (!QUIZZES[quizId]) return;
      qState = { id: quizId, idx: 0, score: 0, wrongs: [] };
      document.querySelectorAll('.quiz-selector').forEach(function (el) {
        el.classList.remove('active-sust', 'active-digi');
      });
      var sel = document.getElementById('qsel-' + quizId);
      if (sel) sel.classList.add(QUIZZES[quizId].mod === 'sust' ? 'active-sust' : 'active-digi');
      renderQuizStep();
    }

    function renderQuizStep() {
      var box = document.getElementById('quiz-box');
      var quiz = QUIZZES[qState.id];
      var total = quiz.questions.length;

      if (qState.idx >= total) {
        var pct = Math.round((qState.score / total) * 100);
        var prog = getProgress();
        if (typeof prog[qState.id] !== 'number' || pct > prog[qState.id]) {
          prog[qState.id] = pct;
          setProgress(prog);
        }
        refreshProgressUI();
        var hasWrongs = qState.wrongs.length > 0;
        box.innerHTML = '<div class="stack" style="text-align:center;padding:1.25rem 0;">' +
          '<div><span class="badge ' + (quiz.mod === 'sust' ? 'badge-sust' : 'badge-digi') + '">Quiz Completado</span>' +
          '<h3 style="font-size:1.5rem;margin-top:0.5rem;">' + escapeQuizText(quiz.title) + '</h3></div>' +
          '<div style="font-size:3.25rem;font-weight:800;line-height:1;">' + pct + '%</div>' +
          '<p style="font-size:0.95rem;color:var(--text-muted);">Has acertado <strong>' + qState.score + '</strong> de <strong>' + total + '</strong> preguntas (' + qState.wrongs.length + ' fallos).</p>' +
          '<div class="row" style="justify-content:center;">' +
            '<button class="btn ' + (quiz.mod === 'sust' ? 'btn-sust' : 'btn-digi') + '" onclick="startQuiz(\'' + qState.id + '\')">Reintentar Quiz</button>' +
            (hasWrongs ? '<button class="btn btn-outline" onclick="renderQuizErrors()">Revisar ' + qState.wrongs.length + ' fallos</button>' : '') +
            '<button class="btn btn-outline" onclick="switchView(\'dashboard\')">Volver al Inicio</button>' +
          '</div></div>';
        return;
      }

      var item = quiz.questions[qState.idx];
      var letters = ['A', 'B', 'C', 'D'];
      var pctBar = Math.round((qState.idx / total) * 100);
      var fillColor = quiz.mod === 'sust' ? 'var(--sust-dark)' : 'var(--digi-dark)';

      box.innerHTML = '<div class="stack-sm" style="gap:1rem;">' +
        '<div class="between" style="font-size:0.78rem;font-weight:700;color:var(--text-soft);">' +
          '<span>' + escapeQuizText(quiz.title) + '</span><span>Pregunta ' + (qState.idx + 1) + ' de ' + total + '</span>' +
        '</div>' +
        '<div class="progress-track"><div style="height:100%;width:' + pctBar + '%;background:' + fillColor + ';transition:width 0.3s ease;"></div></div>' +
        '<h3 style="font-size:1.12rem;line-height:1.4;margin-top:0.25rem;">' + escapeQuizText(item.q) + '</h3>' +
        '<div id="q-options" class="stack-sm">' +
          item.o.map(function (opt, i) {
            return '<button class="quiz-opt" onclick="selectAnswer(' + i + ')"><span class="opt-letter">' + letters[i] + '</span><span>' + escapeQuizText(opt) + '</span></button>';
          }).join('') +
        '</div>' +
        '<div id="q-feedback" style="display:none;"></div>' +
      '</div>';
    }

    function selectAnswer(choice) {
      var quiz = QUIZZES[qState.id];
      var item = quiz.questions[qState.idx];
      var btns = document.querySelectorAll('#q-options .quiz-opt');
      btns.forEach(function (b, i) {
        b.disabled = true;
        if (i === item.a) b.classList.add('correct');
        else if (i === choice) b.classList.add('wrong');
        else b.classList.add('dimmed');
      });
      var ok = choice === item.a;
      if (ok) qState.score++;
      else qState.wrongs.push({ num: qState.idx + 1, q: item.q, chosen: item.o[choice], correct: item.o[item.a], exp: item.e });

      var fb = document.getElementById('q-feedback');
      fb.style.display = 'flex';
      fb.className = 'feedback-box ' + (ok ? 'feedback-ok' : 'feedback-err');
      fb.innerHTML = '<div><strong>' + (ok ? '¡Correcto!' : 'Respuesta incorrecta.') + '</strong> ' + escapeQuizText(item.e) + '</div>' +
        '<div><button class="btn btn-primary btn-sm" onclick="nextQuestion()">' +
        (qState.idx + 1 < quiz.questions.length ? 'Siguiente pregunta →' : 'Ver resultado final') + '</button></div>';
    }

    function nextQuestion() { qState.idx++; renderQuizStep(); }

    function renderQuizErrors() {
      var box = document.getElementById('quiz-box');
      var quiz = QUIZZES[qState.id];
      box.innerHTML = '<div class="stack-sm" style="gap:1rem;">' +
        '<div class="between"><h3>Revisión de fallos · ' + escapeQuizText(quiz.title) + '</h3>' +
        '<button class="btn btn-primary btn-sm" onclick="startQuiz(\'' + qState.id + '\')">Reintentar Quiz</button></div>' +
        qState.wrongs.map(function (w) {
          return '<div class="review-item">' +
            '<div style="font-weight:800;color:var(--text);">Pregunta ' + w.num + ': ' + escapeQuizText(w.q) + '</div>' +
            '<div style="color:var(--danger-dark);"><strong>Tu respuesta:</strong> ' + escapeQuizText(w.chosen) + '</div>' +
            '<div style="color:var(--sust-dark);"><strong>Correcta:</strong> ' + escapeQuizText(w.correct) + '</div>' +
            '<div style="color:var(--text-muted);margin-top:0.2rem;"><em>Explicación:</em> ' + escapeQuizText(w.exp) + '</div>' +
          '</div>';
        }).join('') +
      '</div>';
    }

    /* ==================== PROGRESS UI ==================== */
    function refreshProgressUI() {
      var prog = getProgress();
      var reads = getReadTopics();
      var exercises = getExerciseProgress();
      var ids = ['sost1', 'sost2', 'dig1', 'dig2', 'sost1-extra', 'sost2-extra', 'dig1-extra', 'dig2-extra'];
      var coreIds = ['sost1', 'sost2', 'dig1', 'dig2'];
      var done = 0, readCount = 0, exerciseCount = 0, totalPct = 0;
      ids.forEach(function (id) {
        var el = document.getElementById('qscore-' + id);
        if (typeof prog[id] === 'number') {
          if (el) el.textContent = 'Mejor: ' + prog[id] + '%';
        } else {
          if (el) el.textContent = 'Sin hacer';
        }
      });
      coreIds.forEach(function (id) {
        if (reads[id]) readCount++;
        if (exercises[id] && exercises[id].done) exerciseCount++;
        if (typeof prog[id] === 'number') {
          done++;
          totalPct += prog[id];
        }
      });
      var globalPct = Math.round(((done + readCount + exerciseCount) / (coreIds.length * 3)) * 100);
      var bar = document.getElementById('dash-bar');
      var pctEl = document.getElementById('dash-pct');
      var readEl = document.getElementById('dash-read');
      var doneEl = document.getElementById('dash-done');
      var avgEl = document.getElementById('dash-avg');
      var exerciseEl = document.getElementById('dash-exercises');
      if (bar) bar.style.width = globalPct + '%';
      if (pctEl) pctEl.textContent = globalPct + '%';
      if (readEl) readEl.textContent = readCount + '/4';
      if (doneEl) doneEl.textContent = done + '/4';
      if (avgEl) avgEl.textContent = done ? Math.round(totalPct / done) + '%' : '--';
      if (exerciseEl) exerciseEl.textContent = exerciseCount + '/4';
    }

    /* ==================== INIT ==================== */
    document.addEventListener('DOMContentLoaded', function () {
      try {
        if (localStorage.getItem(THEME_KEY) === 'dark') applyTheme('dark');
      } catch (e) {}
      if (document.getElementById('reader-content')) {
        var requestedTopicId = new URLSearchParams(window.location.search).get('topic') || 'sost1';
        var topicId = FULL_TOPICS[requestedTopicId] ? requestedTopicId : 'sost1';
        var topicGroup = topicId.indexOf('dig') === 0 ? 'dig' : 'sost';
        document.querySelectorAll('.reader-tab').forEach(function (tab) {
          tab.hidden = tab.id.indexOf('rtab-' + topicGroup) !== 0;
        });
        renderFullTopic(topicId);
      }
      if (document.getElementById('flashcards-grid')) renderFlashcards('all');
      if (document.getElementById('chuleta-list')) renderChuleta();
      if (document.getElementById('exercise-picker')) {
        renderExercisePicker();
        var exerciseId = new URLSearchParams(window.location.search).get('exercise');
        if (exerciseId && EXERCISES[exerciseId]) renderExercise(exerciseId);
      }
      var quizId = document.body.getAttribute('data-quiz-id');
      if (quizId && QUIZZES[quizId]) startQuiz(quizId);
      else if (quizId && ADDITIONAL_QUIZZES[quizId]) loadAdditionalQuiz(quizId);
      refreshProgressUI();
    });
