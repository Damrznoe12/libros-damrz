// js/GenerarInforme.js - VERSIÓN PREMIUM MEJORADA

window.GenerarInforme = function () {
    console.log("Generando informe premium mejorado...");

    if (!window.jspdf) {
        alert("Error: La librería jsPDF no cargó.");
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // === PALETA DE COLORES REFINADA ===
    const C_NEGRO = [15, 15, 15];
    const C_DORADO = [203, 161, 53];
    const C_DORADO_CLARO = [226, 198, 128];
    const C_GRIS_OSCURO = [60, 60, 60];
    const C_GRIS_MEDIO = [120, 120, 120];
    const C_GRIS_CLARO = [245, 245, 245];
    const C_BLANCO = [255, 255, 255];

    // Datos del usuario
    const sesion = JSON.parse(localStorage.getItem('sesion_activa'));
    const nombreUsuario = sesion ? sesion.nombre.toUpperCase() : "INVITADO";
    const emailUsuario = sesion ? sesion.email : "Sin correo registrado";
    const fecha = new Date().toLocaleDateString('es-ES', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });

    // ==========================================
    // 1. HEADER PREMIUM CON DEGRADADO VISUAL
    // ==========================================

    // Fondo superior elegante
    doc.setFillColor(...C_NEGRO);
    doc.rect(0, 0, 210, 50, 'F');

    // Barra dorada decorativa (superior)
    doc.setFillColor(...C_DORADO);
    doc.rect(0, 0, 210, 3, 'F');

    // Franja lateral izquierda con degradado simulado
    doc.setFillColor(...C_DORADO);
    doc.rect(0, 3, 8, 294, 'F');

    doc.setFillColor(...C_DORADO_CLARO);
    doc.rect(8, 3, 2, 294, 'F');

    // Logo y Título Principal
    doc.setFont("helvetica", "bold");
    doc.setFontSize(32);
    doc.setTextColor(...C_BLANCO);
    doc.text("BOOKS", 20, 22);

    doc.setTextColor(...C_DORADO);
    doc.setFontSize(32);
    doc.text("ORRAI", 60, 22);

    // Línea decorativa bajo el logo
    doc.setDrawColor(...C_DORADO);
    doc.setLineWidth(0.8);
    doc.line(20, 26, 85, 26);

    // Subtítulo elegante
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(200, 200, 200);
    doc.text("REPORTE DE INVENTARIO PERSONAL", 20, 35);

    // Número de documento (esquina superior derecha)
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(...C_DORADO);
    doc.text("DOCUMENTO N°", 195, 15, { align: "right" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    doc.setTextColor(...C_BLANCO);
    const docNum = `INV-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9999)).padStart(4, '0')}`;
    doc.text(docNum, 195, 22, { align: "right" });

    // ==========================================
    // 2. CARD DE INFORMACIÓN DEL USUARIO
    // ==========================================

    let y = 60;

    // Sombra sutil (simulada)
    doc.setFillColor(230, 230, 230);
    doc.roundedRect(21, y + 1, 170, 32, 3, 3, 'F');

    // Card principal
    doc.setFillColor(...C_BLANCO);
    doc.setDrawColor(...C_DORADO);
    doc.setLineWidth(0.5);
    doc.roundedRect(20, y, 170, 32, 3, 3, 'FD');

    // Iconos simulados con círculos
    doc.setFillColor(...C_DORADO_CLARO);
    doc.circle(28, y + 10, 3, 'F');
    doc.circle(28, y + 20, 3, 'F');
    doc.circle(120, y + 10, 3, 'F');

    // Etiquetas con estilo
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(...C_DORADO);

    doc.text("PROPIETARIO", 35, y + 9);
    doc.text("CORREO ELECTRÓNICO", 35, y + 19);
    doc.text("FECHA DE EMISIÓN", 127, y + 9);

    // Valores
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(...C_NEGRO);

    doc.text(nombreUsuario.length > 35 ? nombreUsuario.substring(0, 32) + "..." : nombreUsuario, 35, y + 14);
    doc.text(emailUsuario.length > 35 ? emailUsuario.substring(0, 32) + "..." : emailUsuario, 35, y + 24);

    // Fecha capitalizada
    const fechaCapitalizada = fecha.charAt(0).toUpperCase() + fecha.slice(1);
    doc.text(fechaCapitalizada, 127, y + 14);

    // ==========================================
    // 3. TABLA MODERNA DE LIBROS
    // ==========================================

    y = 105;

    // Título de sección
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(...C_NEGRO);
    doc.text("Inventario de Libros", 20, y);

    // Línea decorativa
    doc.setDrawColor(...C_DORADO);
    doc.setLineWidth(1.5);
    doc.line(20, y + 2, 60, y + 2);

    y += 10;

    const tarjetas = document.querySelectorAll('.book-card');

    // Header de tabla con gradiente simulado
    doc.setFillColor(...C_NEGRO);
    doc.roundedRect(20, y, 170, 12, 2, 2, 'F');

    // Texto del header
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(...C_BLANCO);

    doc.text("#", 26, y + 8);
    doc.text("TÍTULO DEL LIBRO", 38, y + 8);
    doc.text("AUTOR", 115, y + 8);
    doc.text("GÉNERO", 165, y + 8);

    y += 12;

    // ==========================================
    // 4. FILAS DE DATOS CON DISEÑO MEJORADO
    // ==========================================

    if (tarjetas.length === 0) {
        y += 15;
        doc.setFillColor(255, 248, 240);
        doc.roundedRect(20, y, 170, 20, 2, 2, 'F');

        doc.setFont("helvetica", "italic");
        doc.setFontSize(11);
        doc.setTextColor(...C_GRIS_MEDIO);
        doc.text("No se encontraron libros en la colección.", 105, y + 12, { align: "center" });
    } else {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);

        tarjetas.forEach((card, index) => {
            let titulo = card.querySelector('h3')?.innerText || 'Sin Título';
            let autor = card.querySelector('p')?.innerText || 'Desconocido';

            let genero = "General";
            const smallTag = card.querySelector('small');
            const pTags = card.querySelectorAll('p');
            if (smallTag) genero = smallTag.innerText;
            else if (pTags.length > 1) genero = pTags[1].innerText;

            // Truncar texto
            if (titulo.length > 40) titulo = titulo.substring(0, 37) + "...";
            if (autor.length > 28) autor = autor.substring(0, 25) + "...";
            if (genero.length > 18) genero = genero.substring(0, 15) + "...";

            const alturaFila = 9;

            // Fondo alternado con bordes sutiles
            if (index % 2 === 0) {
                doc.setFillColor(...C_GRIS_CLARO);
            } else {
                doc.setFillColor(...C_BLANCO);
            }
            doc.rect(20, y, 170, alturaFila, 'F');

            // Línea separadora sutil
            doc.setDrawColor(230, 230, 230);
            doc.setLineWidth(0.1);
            doc.line(20, y + alturaFila, 190, y + alturaFila);

            // Número con círculo
            doc.setFillColor(...C_DORADO_CLARO);
            doc.circle(26, y + 4.5, 2.5, 'F');

            doc.setFont("helvetica", "bold");
            doc.setFontSize(7);
            doc.setTextColor(...C_NEGRO);
            doc.text(`${index + 1}`, 26, y + 5.5, { align: "center" });

            // Contenido
            doc.setFont("helvetica", "normal");
            doc.setFontSize(9);
            doc.setTextColor(...C_GRIS_OSCURO);
            doc.text(titulo, 38, y + 6);
            doc.text(autor, 115, y + 6);

            // Badge de género
            const generoWidth = doc.getTextWidth(genero) + 4;
            doc.setFillColor(250, 245, 235);
            doc.roundedRect(164, y + 2, generoWidth, 5, 1, 1, 'F');

            doc.setFontSize(8);
            doc.setTextColor(...C_DORADO);
            doc.text(genero, 166, y + 5.5);

            y += alturaFila;

            // Control de salto de página
            if (y > 260) {
                doc.addPage();

                // Repetir elementos decorativos
                doc.setFillColor(...C_DORADO);
                doc.rect(0, 0, 8, 297, 'F');
                doc.setFillColor(...C_DORADO_CLARO);
                doc.rect(8, 0, 2, 297, 'F');

                y = 30;

                // Repetir header de tabla
                doc.setFillColor(...C_NEGRO);
                doc.roundedRect(20, y, 170, 12, 2, 2, 'F');
                doc.setFont("helvetica", "bold");
                doc.setFontSize(9);
                doc.setTextColor(...C_BLANCO);
                doc.text("#", 26, y + 8);
                doc.text("TÍTULO DEL LIBRO", 38, y + 8);
                doc.text("AUTOR", 115, y + 8);
                doc.text("GÉNERO", 165, y + 8);
                y += 12;
            }
        });
    }

    // ==========================================
    // 5. RESUMEN ESTADÍSTICO
    // ==========================================

    y += 5;

    // Card de estadísticas
    doc.setFillColor(250, 248, 245);
    doc.setDrawColor(...C_DORADO);
    doc.setLineWidth(0.5);
    doc.roundedRect(20, y, 170, 18, 2, 2, 'FD');

    // Icono de estadísticas
    doc.setFillColor(...C_DORADO);
    doc.circle(30, y + 9, 4, 'F');

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(...C_BLANCO);
    doc.text("Σ", 30, y + 11, { align: "center" });

    // Texto estadístico
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(...C_NEGRO);
    doc.text("RESUMEN DEL INVENTARIO", 42, y + 8);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...C_GRIS_OSCURO);
    doc.text(`Total de libros registrados: ${tarjetas.length} ejemplares`, 42, y + 14);

    // ==========================================
    // 6. FOOTER ELEGANTE
    // ==========================================

    const pageCount = doc.internal.getNumberOfPages();

    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);

        // Barra inferior
        doc.setFillColor(...C_NEGRO);
        doc.rect(0, 287, 210, 10, 'F');

        // Línea dorada superior
        doc.setDrawColor(...C_DORADO);
        doc.setLineWidth(0.5);
        doc.line(0, 287, 210, 287);

        // Texto del footer
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7);
        doc.setTextColor(180, 180, 180);
        doc.text("Documento generado automáticamente por Books ORRAI", 20, 292.5);

        doc.setTextColor(...C_DORADO);
        doc.text(`Página ${i} de ${pageCount}`, 190, 292.5, { align: "right" });
    }

    // Descargar
    const nombreArchivo = `Inventario_BooksORRAI_${nombreUsuario.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(nombreArchivo);

    console.log(" Informe generado exitosamente");
};