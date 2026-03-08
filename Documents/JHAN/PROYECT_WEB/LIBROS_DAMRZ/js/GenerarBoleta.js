// js/GenerarBoleta.js - VERSIÓN PREMIUM MEJORADA

window.RegenerarBoleta = function (librosEncoded, totalVenta, idVenta, fechaCompra) {

    // === DECODIFICAR DATOS ===
    let libros = [];
    try {
        libros = (typeof librosEncoded === 'string')
            ? JSON.parse(decodeURIComponent(librosEncoded))
            : librosEncoded;
    } catch (e) {
        alert("Error al procesar datos.");
        return;
    }

    if (!window.jspdf) {
        alert("Librería PDF no cargada.");
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF('p', 'mm', 'a4');

    // === PALETA DE COLORES REFINADA ===
    const C_NEGRO = [15, 15, 15];
    const C_DORADO = [203, 161, 53];
    const C_DORADO_CLARO = [226, 198, 128];
    const C_GRIS_OSCURO = [60, 60, 60];
    const C_GRIS_MEDIO = [120, 120, 120];
    const C_GRIS_CLARO = [245, 245, 245];
    const C_BLANCO = [255, 255, 255];
    const C_VERDE_EXITO = [46, 125, 50];

    // Datos de sesión
    const sesion = JSON.parse(localStorage.getItem('sesion_activa'));
    const cliente = sesion ? sesion.nombre.toUpperCase() : "CLIENTE GENERAL";

    // Procesar fecha y hora
    let rawFecha = fechaCompra || new Date().toLocaleDateString('es-PE', {
        year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
    let partes = rawFecha.split(',');
    let fecha = partes[0];
    let hora = partes.length > 1 ? partes[1].trim() : "";

    // ==========================================
    // 1. HEADER PREMIUM CON DEGRADADO
    // ==========================================

    // Fondo negro superior
    doc.setFillColor(...C_NEGRO);
    doc.rect(0, 0, 210, 55, 'F');

    // Barra dorada superior
    doc.setFillColor(...C_DORADO);
    doc.rect(0, 0, 210, 4, 'F');

    // Franja lateral decorativa
    doc.setFillColor(...C_DORADO);
    doc.rect(0, 4, 6, 293, 'F');

    doc.setFillColor(...C_DORADO_CLARO);
    doc.rect(6, 4, 2, 293, 'F');

    // Logo principal
    doc.setFont("helvetica", "bold");
    doc.setFontSize(36);
    doc.setTextColor(...C_BLANCO);
    doc.text("BOOKS", 15, 25);

    doc.setTextColor(...C_DORADO);
    doc.text("ORRAI", 70, 25);

    // Línea decorativa bajo logo
    doc.setDrawColor(...C_DORADO);
    doc.setLineWidth(1);
    doc.line(15, 29, 105, 29);

    // Tagline
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(200, 200, 200);
    doc.text("Tu puerta al conocimiento", 15, 36);

    // Badge de tipo de documento
    doc.setFillColor(...C_DORADO);
    doc.roundedRect(15, 42, 35, 8, 2, 2, 'F');

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(...C_NEGRO);
    doc.text("BOLETA DE VENTA", 32.5, 47, { align: "center" });

    // Info empresa (lado derecho)
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(200, 200, 200);

    doc.text("RUC: 20601234567", 195, 16, { align: "right" });
    doc.text("Av. Giraldez 123 - Huancayo, Perú", 195, 21, { align: "right" });
    doc.text("Tel: (064) 123-4567", 195, 26, { align: "right" });
    doc.text("hola@booksorrai.com", 195, 31, { align: "right" });
    doc.text("www.booksorrai.com", 195, 36, { align: "right" });

    // ==========================================
    // 2. INFORMACIÓN DEL DOCUMENTO
    // ==========================================

    let y = 68;

    // Sombra sutil
    doc.setFillColor(230, 230, 230);
    doc.roundedRect(16, y + 1, 178, 28, 3, 3, 'F');

    // Card principal
    doc.setFillColor(...C_BLANCO);
    doc.setDrawColor(...C_DORADO);
    doc.setLineWidth(0.5);
    doc.roundedRect(15, y, 178, 28, 3, 3, 'FD');

    // Iconos decorativos (círculos)
    doc.setFillColor(...C_DORADO_CLARO);
    doc.circle(23, y + 8, 2.5, 'F');
    doc.circle(23, y + 18, 2.5, 'F');
    doc.circle(100, y + 8, 2.5, 'F');
    doc.circle(100, y + 18, 2.5, 'F');

    // Etiquetas
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.setTextColor(...C_DORADO);

    doc.text("N° DOCUMENTO", 29, y + 7);
    doc.text("CLIENTE", 29, y + 17);
    doc.text("FECHA DE EMISIÓN", 106, y + 7);
    doc.text("HORA", 106, y + 17);

    // Valores
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(...C_NEGRO);

    const numDoc = `B001-${String(idVenta).padStart(6, '0')}`;
    doc.text(numDoc, 29, y + 12);

    const clienteTruncado = cliente.length > 30 ? cliente.substring(0, 27) + "..." : cliente;
    doc.text(clienteTruncado, 29, y + 22);

    doc.text(fecha, 106, y + 12);
    doc.text(hora, 106, y + 22);

    // ==========================================
    // 3. TABLA DE PRODUCTOS MODERNA
    // ==========================================

    y = 110;

    // Título de sección
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(...C_NEGRO);
    doc.text("Detalle de Compra", 15, y);

    // Línea decorativa
    doc.setDrawColor(...C_DORADO);
    doc.setLineWidth(1.5);
    doc.line(15, y + 2, 60, y + 2);

    y += 10;

    // Header de tabla
    doc.setFillColor(...C_NEGRO);
    doc.roundedRect(15, y, 180, 10, 2, 2, 'F');

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(...C_BLANCO);

    doc.text("CANT.", 22, y + 6.5);
    doc.text("DESCRIPCIÓN", 42, y + 6.5);
    doc.text("P. UNITARIO", 150, y + 6.5, { align: "right" });
    doc.text("IMPORTE", 185, y + 6.5, { align: "right" });

    y += 10;

    // Filas de productos
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);

    libros.forEach((item, i) => {
        let titulo = item.titulo || "Libro";
        let precio = parseFloat(item.precio || 0).toFixed(2);

        // Dividir texto largo
        let lines = doc.splitTextToSize(titulo, 95);
        let alturaFila = Math.max(9, 7 + (lines.length - 1) * 4);

        // Fondo alternado
        if (i % 2 === 0) {
            doc.setFillColor(...C_GRIS_CLARO);
        } else {
            doc.setFillColor(...C_BLANCO);
        }
        doc.rect(15, y, 180, alturaFila, 'F');

        // Línea separadora sutil
        doc.setDrawColor(230, 230, 230);
        doc.setLineWidth(0.1);
        doc.line(15, y + alturaFila, 195, y + alturaFila);

        // Cantidad con badge
        doc.setFillColor(...C_DORADO_CLARO);
        doc.circle(22, y + alturaFila / 2, 2.5, 'F');

        doc.setFont("helvetica", "bold");
        doc.setFontSize(8);
        doc.setTextColor(...C_NEGRO);
        doc.text("1", 22, y + alturaFila / 2 + 1, { align: "center" });

        // Descripción
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(...C_GRIS_OSCURO);
        doc.text(lines, 42, y + 6);

        // Precios
        doc.setTextColor(...C_NEGRO);
        doc.text(`S/ ${precio}`, 150, y + 6, { align: "right" });
        doc.text(`S/ ${precio}`, 185, y + 6, { align: "right" });

        y += alturaFila;
    });

    // Línea de cierre de tabla
    doc.setDrawColor(...C_DORADO);
    doc.setLineWidth(0.8);
    doc.line(15, y, 195, y);

    // ==========================================
    // 4. INFORMACIÓN DE PAGO Y TOTALES
    // ==========================================

    y += 12;
    const yBase = y;

    // === COLUMNA IZQUIERDA: INFO DE PAGO ===

    // Card de información de pago (más alto para incluir todo)
    doc.setFillColor(250, 248, 245);
    doc.setDrawColor(...C_DORADO_CLARO);
    doc.setLineWidth(0.3);
    doc.roundedRect(15, y, 90, 50, 2, 2, 'FD');

    // Título
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(...C_NEGRO);
    doc.text("INFORMACIÓN DE PAGO", 20, y + 6);

    // Generar QR Code profesional
    try {
        // Crear elemento canvas temporal
        const qrCanvas = document.createElement('canvas');

        // Verificar si QRCode está disponible
        if (typeof QRCode !== 'undefined') {
            const qrCode = new QRCode(qrCanvas, {
                text: `BOOKS ORRAI|Boleta:${numDoc}|Cliente:${cliente}|Total:S/${total}|Fecha:${fecha}`,
                width: 128,
                height: 128,
                colorDark: "#000000",
                colorLight: "#ffffff",
                correctLevel: QRCode.CorrectLevel.H
            });

            // Esperar a que se genere el QR
            setTimeout(() => {
                const qrImage = qrCanvas.toDataURL("image/png");
                doc.addImage(qrImage, 'PNG', 20, y + 10, 25, 25);
            }, 100);
        } else {
            // Fallback: QR simulado mejorado
            doc.setFillColor(0);
            doc.roundedRect(20, y + 10, 25, 25, 1, 1, 'F');
            doc.setFillColor(...C_BLANCO);
            doc.rect(22, y + 12, 5, 5, 'F');
            doc.rect(38, y + 12, 5, 5, 'F');
            doc.rect(22, y + 28, 5, 5, 'F');
            doc.setFillColor(0);
            doc.rect(23.5, y + 13.5, 2, 2, 'F');
            doc.rect(39.5, y + 13.5, 2, 2, 'F');
            doc.rect(23.5, y + 29.5, 2, 2, 'F');
        }
    } catch (e) {
        console.warn('Error generando QR, usando fallback:', e);
        // Fallback visual
        doc.setFillColor(0);
        doc.roundedRect(20, y + 10, 25, 25, 1, 1, 'F');
        doc.setFillColor(...C_BLANCO);
        doc.rect(22, y + 12, 5, 5, 'F');
        doc.rect(38, y + 12, 5, 5, 'F');
        doc.rect(22, y + 28, 5, 5, 'F');
    }

    // Detalles de pago
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...C_GRIS_OSCURO);

    doc.text("Método:", 50, y + 15);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.text("Tarjeta Crédito/Débito", 50, y + 19);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text("Moneda:", 50, y + 26);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.text("Soles (PEN)", 50, y + 30);

    // === COLUMNA DERECHA: TOTALES DENTRO DEL CARD ===

    // Card para totales
    doc.setFillColor(...C_BLANCO);
    doc.setDrawColor(...C_DORADO_CLARO);
    doc.setLineWidth(0.3);
    doc.roundedRect(110, y, 85, 50, 2, 2, 'FD');

    const xLbl = 120;
    const xVal = 187;

    // Cálculos
    const total = parseFloat(totalVenta).toFixed(2);
    const subtotal = (totalVenta / 1.18).toFixed(2);
    const igv = (totalVenta - subtotal).toFixed(2);

    // Subtotal
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...C_GRIS_OSCURO);
    doc.text("Subtotal:", xLbl, y + 10);
    doc.setTextColor(...C_NEGRO);
    doc.text(`S/ ${subtotal}`, xVal, y + 10, { align: "right" });

    // IGV
    doc.setTextColor(...C_GRIS_OSCURO);
    doc.text("IGV (18%):", xLbl, y + 17);
    doc.setTextColor(...C_NEGRO);
    doc.text(`S/ ${igv}`, xVal, y + 17, { align: "right" });

    // Línea separadora
    doc.setDrawColor(...C_DORADO);
    doc.setLineWidth(0.5);
    doc.line(120, y + 21, 185, y + 21);

    // TOTAL DESTACADO (ahora dentro del card)
    const totalY = y + 27;

    // Sombra sutil
    doc.setFillColor(240, 230, 200);
    doc.roundedRect(121, totalY + 1, 64, 14, 2, 2, 'F');

    // Box principal del total
    doc.setFillColor(...C_DORADO);
    doc.roundedRect(120, totalY, 64, 14, 2, 2, 'F');

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(...C_NEGRO);
    doc.text("TOTAL A PAGAR", 152, totalY + 6, { align: "center" });

    doc.setFontSize(14);
    doc.text(`S/ ${total}`, 152, totalY + 11.5, { align: "center" });

    // Badge de estado (dentro del card)
    doc.setFillColor(...C_VERDE_EXITO);
    doc.roundedRect(120, y + 44, 64, 5, 1, 1, 'F');

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.setTextColor(...C_BLANCO);
    doc.text("✓ PAGADO", 152, y + 47.5, { align: "center" });

    y += 50;

    // ==========================================
    // 5. MENSAJE DE AGRADECIMIENTO
    // ==========================================

    y += 15;

    doc.setFillColor(255, 248, 240);
    doc.roundedRect(15, y, 180, 12, 2, 2, 'F');

    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.setTextColor(...C_GRIS_MEDIO);
    doc.text("¡Gracias por tu compra! Tu apoyo nos permite seguir ofreciendo", 105, y + 5, { align: "center" });
    doc.text("los mejores libros. ¡Esperamos verte pronto!", 105, y + 9, { align: "center" });

    // ==========================================
    // 6. FOOTER ELEGANTE
    // ==========================================

    const pageH = doc.internal.pageSize.height;

    // Barra inferior
    doc.setFillColor(...C_NEGRO);
    doc.rect(0, pageH - 15, 210, 15, 'F');

    // Línea dorada
    doc.setDrawColor(...C_DORADO);
    doc.setLineWidth(0.5);
    doc.line(0, pageH - 15, 210, pageH - 15);

    // Textos del footer
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(180, 180, 180);
    doc.text("Este documento ha sido generado electrónicamente", 15, pageH - 8);
    doc.text("Books ORRAI - Sistema de Gestión de Ventas", 15, pageH - 4);

    doc.setTextColor(...C_DORADO);
    doc.text(`Documento válido | ${new Date().toLocaleString('es-PE')}`, 195, pageH - 6, { align: "right" });

    // Descargar
    doc.save(`Boleta_BooksORRAI_${numDoc}.pdf`);

    console.log("✓ Boleta generada exitosamente");
};