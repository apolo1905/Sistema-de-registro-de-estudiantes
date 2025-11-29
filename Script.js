// Array para almacenar los estudiantes
let students = [];
const API_URL = 'http://localhost:3000/api';

// Cargar estudiantes del servidor al cargar la página
document.addEventListener('DOMContentLoaded', () => {
    loadStudents();
    
    // Event listener para el formulario
    document.getElementById('studentForm').addEventListener('submit', handleFormSubmit);
    
    // Event listener para la búsqueda
    document.getElementById('searchInput').addEventListener('input', handleSearch);
});

// Manejar el envío del formulario
async function handleFormSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    
    // Obtener solo los campos necesarios (excluir id y fecha_registro que son readonly/disabled)
    const nombre = formData.get('nombre');
    const apellido = formData.get('apellido');
    const email = formData.get('email');
    const telefono = formData.get('telefono');
    const fecha_nacimiento = formData.get('fecha_nacimiento');
    const carrera = formData.get('carrera');
    
    // Limpiar y validar los valores
    const nombreClean = nombre ? nombre.trim() : '';
    const apellidoClean = apellido ? apellido.trim() : '';
    const emailClean = email ? email.trim() : '';
    const telefonoClean = telefono ? telefono.trim() : null;
    const fechaNacimientoClean = fecha_nacimiento ? fecha_nacimiento.trim() : '';
    const carreraClean = carrera ? carrera.trim() : '';
    
    const studentData = {
        nombre: nombreClean,
        apellido: apellidoClean,
        email: emailClean,
        telefono: telefonoClean,
        fecha_nacimiento: fechaNacimientoClean,
        carrera: carreraClean
    };
    
    console.log('📝 Datos capturados del formulario:');
    console.log('  - nombre (raw):', nombre, '→ (clean):', nombreClean);
    console.log('  - apellido (raw):', apellido, '→ (clean):', apellidoClean);
    console.log('  - email (raw):', email, '→ (clean):', emailClean);
    console.log('  - telefono (raw):', telefono, '→ (clean):', telefonoClean);
    console.log('  - fecha_nacimiento (raw):', fecha_nacimiento, '→ (clean):', fechaNacimientoClean);
    console.log('  - carrera (raw):', carrera, '→ (clean):', carreraClean);
    
    // Validar que los campos requeridos no estén vacíos
    const camposFaltantes = [];
    if (!nombreClean || nombreClean === '') {
        camposFaltantes.push('Nombre');
        console.log('  ❌ nombre está vacío');
    }
    if (!apellidoClean || apellidoClean === '') {
        camposFaltantes.push('Apellido');
        console.log('  ❌ apellido está vacío');
    }
    if (!emailClean || emailClean === '') {
        camposFaltantes.push('Email');
        console.log('  ❌ email está vacío');
    }
    if (!fechaNacimientoClean || fechaNacimientoClean === '') {
        camposFaltantes.push('Fecha de Nacimiento');
        console.log('  ❌ fecha_nacimiento está vacío');
    }
    if (!carreraClean || carreraClean === '') {
        camposFaltantes.push('Carrera');
        console.log('  ❌ carrera está vacío');
    }
    
    if (camposFaltantes.length > 0) {
        showNotification(`Por favor completa los siguientes campos requeridos: ${camposFaltantes.join(', ')}`, 'error');
        console.log('❌ Campos faltantes:', camposFaltantes);
        console.log('❌ Datos completos capturados:', studentData);
        return;
    }
    
    console.log('✅ Todos los campos están completos');
    console.log('📤 Enviando datos al servidor:', JSON.stringify(studentData, null, 2));
    console.log('🌐 URL de la API:', `${API_URL}/estudiantes`);
    
    try {
        const response = await fetch(`${API_URL}/estudiantes`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(studentData)
        });
        
        console.log('Respuesta del servidor:', response.status, response.statusText);
        
        let data;
        try {
            data = await response.json();
        } catch (parseError) {
            console.error('Error parseando respuesta:', parseError);
            throw new Error('El servidor no respondió correctamente. Verifica que el servidor esté corriendo.');
        }
        
        if (!response.ok) {
            let errorMessage = data.error || `Error al registrar estudiante (${response.status})`;
            if (data.camposFaltantes && data.camposFaltantes.length > 0) {
                errorMessage = `Faltan los siguientes campos: ${data.camposFaltantes.join(', ')}`;
            }
            throw new Error(errorMessage);
        }
        
        // Mostrar ID y fecha de registro en el formulario
        const idField = document.getElementById('id');
        const fechaRegistroField = document.getElementById('fecha_registro');
        
        idField.disabled = false;
        fechaRegistroField.disabled = false;
        
        idField.value = data.id || 'Asignado';
        const fechaActual = new Date().toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        fechaRegistroField.value = fechaActual;
        
        // Limpiar solo los campos editables
        document.getElementById('nombre').value = '';
        document.getElementById('apellido').value = '';
        document.getElementById('email').value = '';
        document.getElementById('telefono').value = '';
        document.getElementById('fecha_nacimiento').value = '';
        document.getElementById('carrera').value = '';
        
        showNotification('Estudiante registrado exitosamente', 'success');
        loadStudents(); // Recargar la lista
        
        // Limpiar ID y fecha después de 5 segundos y volver a deshabilitar
        setTimeout(() => {
            idField.value = '';
            fechaRegistroField.value = '';
            idField.disabled = true;
            fechaRegistroField.disabled = true;
        }, 5000);
    } catch (error) {
        console.error('Error completo:', error);
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
            showNotification('No se pudo conectar al servidor. Verifica que el servidor esté corriendo en http://localhost:3000', 'error');
        } else {
            showNotification(error.message || 'Error al registrar estudiante', 'error');
        }
    }
}

// Cargar estudiantes del servidor
async function loadStudents() {
    try {
        console.log('Cargando estudiantes desde:', `${API_URL}/estudiantes`);
        const response = await fetch(`${API_URL}/estudiantes`);
        console.log('Respuesta GET estudiantes:', response.status, response.statusText);
        
        if (!response.ok) {
            throw new Error(`Error al cargar estudiantes (${response.status})`);
        }
        students = await response.json();
        console.log('Estudiantes cargados:', students.length);
        renderStudents();
    } catch (error) {
        console.error('Error cargando estudiantes:', error);
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
            showNotification('No se pudo conectar al servidor. Verifica que el servidor esté corriendo en http://localhost:3000', 'error');
        } else {
            showNotification('Error al cargar estudiantes. Verifica que el servidor esté corriendo.', 'error');
        }
        renderStudents([]);
    }
}

// Función helper para escapar HTML y prevenir XSS
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Renderizar la lista de estudiantes
function renderStudents(filteredStudents = null) {
    const studentsList = document.getElementById('studentsList');
    const studentsToRender = filteredStudents || students;
    
    // Actualizar contador
    document.getElementById('studentCount').textContent = 
        `${studentsToRender.length} estudiante${studentsToRender.length !== 1 ? 's' : ''}`;
    
    if (studentsToRender.length === 0) {
        studentsList.innerHTML = '<p class="empty-message">No hay estudiantes registrados aún.</p>';
        return;
    }
    
    studentsList.innerHTML = studentsToRender.map(student => {
        // Formatear fecha de registro
        const fechaRegistro = student.fecha_registro 
            ? new Date(student.fecha_registro).toLocaleDateString('es-ES', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            })
            : 'Fecha no disponible';
        
        // Calcular edad a partir de fecha_nacimiento
        let edad = 'N/A';
        if (student.fecha_nacimiento) {
            const fechaNac = new Date(student.fecha_nacimiento);
            const hoy = new Date();
            let edadCalculada = hoy.getFullYear() - fechaNac.getFullYear();
            const mes = hoy.getMonth() - fechaNac.getMonth();
            if (mes < 0 || (mes === 0 && hoy.getDate() < fechaNac.getDate())) {
                edadCalculada--;
            }
            edad = edadCalculada;
        }
        
        // Formatear fecha de nacimiento
        const fechaNacimientoFormateada = student.fecha_nacimiento 
            ? new Date(student.fecha_nacimiento).toLocaleDateString('es-ES', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            })
            : 'No especificada';
        
        return `
        <div class="student-card" data-id="${student.id}">
            <div class="student-header">
                <div class="student-title-section">
                    <div class="student-id-badge">🆔 ID: ${student.id}</div>
                    <div class="student-name">${escapeHtml(student.nombre)} ${escapeHtml(student.apellido)}</div>
                    <div class="student-date">📅 Fecha de Registro: ${fechaRegistro}</div>
                </div>
                <button class="btn-delete" onclick="deleteStudent(${student.id})" title="Eliminar estudiante">🗑️ Eliminar</button>
            </div>
            <div class="student-info">
                <div class="info-item">
                    <strong>🆔 ID:</strong>
                    <span class="id-display">${student.id}</span>
                </div>
                <div class="info-item">
                    <strong>📧 Email:</strong>
                    <span><a href="mailto:${escapeHtml(student.email)}">${escapeHtml(student.email)}</a></span>
                </div>
                <div class="info-item">
                    <strong>📞 Teléfono:</strong>
                    <span>${student.telefono ? `<a href="tel:${escapeHtml(student.telefono)}">${escapeHtml(student.telefono)}</a>` : '<span class="no-data">No especificado</span>'}</span>
                </div>
                <div class="info-item">
                    <strong>🎂 Fecha de Nacimiento:</strong>
                    <span>${fechaNacimientoFormateada}</span>
                </div>
                <div class="info-item">
                    <strong>👤 Edad:</strong>
                    <span>${edad} años</span>
                </div>
                <div class="info-item">
                    <strong>📅 Fecha de Registro:</strong>
                    <span>${fechaRegistro}</span>
                </div>
                <div class="info-item full-width">
                    <strong>🎓 Carrera:</strong>
                    <span class="carrera-badge">${escapeHtml(student.carrera || 'No especificada')}</span>
                </div>
            </div>
        </div>
    `;
    }).join('');
}

// Eliminar estudiante
async function deleteStudent(id) {
    if (confirm('¿Estás seguro de que deseas eliminar este estudiante?')) {
        try {
            const response = await fetch(`${API_URL}/estudiantes/${id}`, {
                method: 'DELETE'
            });
            
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.error || 'Error al eliminar estudiante');
            }
            
            showNotification('Estudiante eliminado exitosamente', 'success');
            loadStudents(); // Recargar la lista
        } catch (error) {
            console.error('Error:', error);
            showNotification(error.message || 'Error al eliminar estudiante', 'error');
        }
    }
}

// Manejar búsqueda
async function handleSearch(e) {
    const searchTerm = e.target.value.trim();
    
    if (searchTerm === '') {
        renderStudents();
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/estudiantes/buscar/${encodeURIComponent(searchTerm)}`);
        if (!response.ok) {
            throw new Error('Error al buscar estudiantes');
        }
        const filteredStudents = await response.json();
        renderStudents(filteredStudents);
    } catch (error) {
        console.error('Error buscando:', error);
        // Fallback a búsqueda local si falla la API
        const filteredStudents = students.filter(student => {
            const term = searchTerm.toLowerCase();
            return student.nombre.toLowerCase().includes(term) ||
                   student.apellido.toLowerCase().includes(term) ||
                   student.email.toLowerCase().includes(term) ||
                   (student.carrera && student.carrera.toLowerCase().includes(term)) ||
                   (student.telefono && student.telefono.toLowerCase().includes(term));
        });
        renderStudents(filteredStudents);
    }
}

// Mostrar notificación
function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification ${type}`;
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

/*conexion a la base de datos*/
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// Configuración de la base de datos
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '123456789',
    database: 'records_db',
    port: 3306
});

// Conectar a la base de datos
db.connect((err) => {
    if (err) {
        console.error('Error conectando a la base de datos:', err);
        return;
    }
    console.log('✅ Conectado a la base de datos MySQL');
    
    // Crear tabla si no existe (estructura exacta de la base de datos)
    const createTableQuery = `
        CREATE TABLE IF NOT EXISTS estudiantes (
            id INT AUTO_INCREMENT PRIMARY KEY,
            nombre VARCHAR(100) NOT NULL,
            apellido VARCHAR(100) NOT NULL,
            email VARCHAR(100) UNIQUE NOT NULL,
            telefono VARCHAR(20),
            fecha_nacimiento DATE,
            carrera VARCHAR(100),
            fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `;
    
    db.query(createTableQuery, (err) => {
        if (err) {
            console.error('Error creando tabla:', err);
        } else {
            console.log('✅ Tabla de estudiantes verificada/creada');
        }
    });
});

// Ruta principal - servir el HTML
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Obtener todos los estudiantes
app.get('/api/estudiantes', (req, res) => {
    const query = 'SELECT * FROM estudiantes ORDER BY fecha_registro DESC';
    db.query(query, (err, results) => {
        if (err) {
            console.error('Error obteniendo estudiantes:', err);
            return res.status(500).json({ error: 'Error al obtener estudiantes' });
        }
        res.json(results);
    });
});

// Obtener un estudiante por ID
app.get('/api/estudiantes/:id', (req, res) => {
    const { id } = req.params;
    const query = 'SELECT * FROM estudiantes WHERE id = ?';
    db.query(query, [id], (err, results) => {
        if (err) {
            console.error('Error obteniendo estudiante:', err);
            return res.status(500).json({ error: 'Error al obtener estudiante' });
        }
        if (results.length === 0) {
            return res.status(404).json({ error: 'Estudiante no encontrado' });
        }
        res.json(results[0]);
    });
});

// Crear un nuevo estudiante
app.post('/api/estudiantes', (req, res) => {
    console.log('📥 Solicitud POST recibida en /api/estudiantes');
    console.log('📋 Datos recibidos:', JSON.stringify(req.body, null, 2));
    
    const { nombre, apellido, email, telefono, fecha_nacimiento, carrera } = req.body;
    
    // Validación simplificada y robusta
    const camposFaltantes = [];
    
    // Normalizar valores (convertir null/undefined a string vacío para validación)
    const nombreStr = (nombre && typeof nombre === 'string') ? nombre.trim() : '';
    const apellidoStr = (apellido && typeof apellido === 'string') ? apellido.trim() : '';
    const emailStr = (email && typeof email === 'string') ? email.trim() : '';
    const fechaNacStr = (fecha_nacimiento && typeof fecha_nacimiento === 'string') ? fecha_nacimiento.trim() : '';
    const carreraStr = (carrera && typeof carrera === 'string') ? carrera.trim() : '';
    
    console.log('🔍 Validando campos:');
    console.log('  - nombre:', `"${nombreStr}"`, '(original:', nombre, ')');
    console.log('  - apellido:', `"${apellidoStr}"`, '(original:', apellido, ')');
    console.log('  - email:', `"${emailStr}"`, '(original:', email, ')');
    console.log('  - fecha_nacimiento:', `"${fechaNacStr}"`, '(original:', fecha_nacimiento, ')');
    console.log('  - carrera:', `"${carreraStr}"`, '(original:', carrera, ')');
    
    if (!nombreStr) {
        camposFaltantes.push('nombre');
        console.log('  ❌ nombre está vacío');
    }
    if (!apellidoStr) {
        camposFaltantes.push('apellido');
        console.log('  ❌ apellido está vacío');
    }
    if (!emailStr) {
        camposFaltantes.push('email');
        console.log('  ❌ email está vacío');
    }
    if (!fechaNacStr) {
        camposFaltantes.push('fecha_nacimiento');
        console.log('  ❌ fecha_nacimiento está vacío');
    }
    if (!carreraStr) {
        camposFaltantes.push('carrera');
        console.log('  ❌ carrera está vacío');
    }
    
    if (camposFaltantes.length > 0) {
        console.log('❌ Validación fallida. Campos faltantes:', camposFaltantes);
        return res.status(400).json({ 
            error: 'Faltan campos requeridos',
            camposFaltantes: camposFaltantes,
            datosRecibidos: req.body
        });
    }
    
    const query = `
        INSERT INTO estudiantes (nombre, apellido, email, telefono, fecha_nacimiento, carrera)
        VALUES (?, ?, ?, ?, ?, ?)
    `;
    
    // Usar los valores normalizados
    const telefonoClean = (telefono && typeof telefono === 'string' && telefono.trim() !== '') ? telefono.trim() : null;
    const values = [nombreStr, apellidoStr, emailStr, telefonoClean, fechaNacStr, carreraStr];
    console.log('🔍 Ejecutando query con valores:', values);
    
    db.query(query, values, (err, results) => {
        if (err) {
            console.error('❌ Error creando estudiante:', err);
            console.error('❌ Código de error:', err.code);
            console.error('❌ Mensaje de error:', err.message);
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ error: 'El email ya está registrado' });
            }
            if (err.code === 'ECONNREFUSED' || err.code === 'PROTOCOL_CONNECTION_LOST') {
                return res.status(500).json({ error: 'Error de conexión a la base de datos. Verifica que MySQL esté corriendo.' });
            }
            return res.status(500).json({ error: `Error al crear estudiante: ${err.message}` });
        }
        console.log('✅ Estudiante creado exitosamente con ID:', results.insertId);
        res.status(201).json({ 
            id: results.insertId,
            message: 'Estudiante registrado exitosamente'
        });
    });
});

// Actualizar un estudiante
app.put('/api/estudiantes/:id', (req, res) => {
    const { id } = req.params;
    const { nombre, apellido, email, telefono, fecha_nacimiento, carrera } = req.body;
    
    // Normalizar valores igual que en POST
    const nombreStr = (nombre && typeof nombre === 'string') ? nombre.trim() : '';
    const apellidoStr = (apellido && typeof apellido === 'string') ? apellido.trim() : '';
    const emailStr = (email && typeof email === 'string') ? email.trim() : '';
    const fechaNacStr = (fecha_nacimiento && typeof fecha_nacimiento === 'string') ? fecha_nacimiento.trim() : '';
    const carreraStr = (carrera && typeof carrera === 'string') ? carrera.trim() : '';
    const telefonoClean = (telefono && typeof telefono === 'string' && telefono.trim() !== '') ? telefono.trim() : null;
    
    // Validación básica
    if (!nombreStr || !apellidoStr || !emailStr || !fechaNacStr || !carreraStr) {
        return res.status(400).json({ error: 'Faltan campos requeridos' });
    }
    
    const query = `
        UPDATE estudiantes 
        SET nombre = ?, apellido = ?, email = ?, telefono = ?, fecha_nacimiento = ?, carrera = ?
        WHERE id = ?
    `;
    
    db.query(query, [nombreStr, apellidoStr, emailStr, telefonoClean, fechaNacStr, carreraStr, id], (err, results) => {
        if (err) {
            console.error('Error actualizando estudiante:', err);
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ error: 'El email ya está registrado' });
            }
            return res.status(500).json({ error: 'Error al actualizar estudiante' });
        }
        if (results.affectedRows === 0) {
            return res.status(404).json({ error: 'Estudiante no encontrado' });
        }
        res.json({ message: 'Estudiante actualizado exitosamente' });
    });
});

// Eliminar un estudiante
app.delete('/api/estudiantes/:id', (req, res) => {
    const { id } = req.params;
    const query = 'DELETE FROM estudiantes WHERE id = ?';
    
    db.query(query, [id], (err, results) => {
        if (err) {
            console.error('Error eliminando estudiante:', err);
            return res.status(500).json({ error: 'Error al eliminar estudiante' });
        }
        if (results.affectedRows === 0) {
            return res.status(404).json({ error: 'Estudiante no encontrado' });
        }
        res.json({ message: 'Estudiante eliminado exitosamente' });
    });
});

// Buscar estudiantes
app.get('/api/estudiantes/buscar/:termino', (req, res) => {
    const { termino } = req.params;
    const searchTerm = `%${termino}%`;
    const query = `
        SELECT * FROM estudiantes 
        WHERE nombre LIKE ? OR apellido LIKE ? OR email LIKE ? OR carrera LIKE ? OR telefono LIKE ?
        ORDER BY fecha_registro DESC
    `;
    
    db.query(query, [searchTerm, searchTerm, searchTerm, searchTerm, searchTerm], (err, results) => {
        if (err) {
            console.error('Error buscando estudiantes:', err);
            return res.status(500).json({ error: 'Error al buscar estudiantes' });
        }
        res.json(results);
    });
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});

// Manejo de errores de conexión
db.on('error', (err) => {
    console.error('Error de base de datos:', err);
    if (err.code === 'PROTOCOL_CONNECTION_LOST') {
        console.log('Reconectando a la base de datos...');
        db.connect();
    }
});

