# Capa3D

Cotizador en pesos mexicanos para trabajos de impresión FDM y de resina. Permite presupuestar piezas individuales o lotes, comparar márgenes y entregar una cotización al cliente.

## Empezar

1. [Descarga Capa3D.html](https://github.com/eguiajosue/calculadora-3d/raw/refs/heads/main/Capa3D.html). Si tu navegador muestra código, guarda el archivo con extensión .html y ábrelo con un navegador moderno. La copia incluye las fuentes y la ilustración y funciona sin conexión.
2. En **Datos fijos**, sustituye las tarifas de ejemplo, configura tus perfiles de material e impresora y guarda los cambios. El IVA empieza en 0 % y el margen en 40 %.
3. Elige la tecnología y el modo de producción. En un lote, **Por pieza** multiplica material, tiempos y artículos por el número de piezas. **Total del lote** interpreta esas mismas entradas como totales del pedido. Cambiar de modo reinterpreta los valores escritos.
4. Añade los consumos, tiempos y artículos. Ajusta el margen o fija un precio final por pieza. Guarda una copia en **Historial**. Usa el botón de impresora para imprimir o guardar un PDF sin costos internos.

## Cálculo

El costo incluye gramos de filamento a precio por kg o mililitros de resina a precio por litro, horas de máquina, electricidad según potencia promedio, trabajo manual, componentes y empaque. Los gastos indirectos se aplican como porcentaje de la suma anterior.

El precio sugerido por pieza es el costo unitario dividido entre (1 − margen) y multiplicado por (1 + IVA), con tasas expresadas como fracciones. Se redondea al centavo sin quedar por debajo del costo con IVA. El total es el precio unitario redondeado por la cantidad de piezas. La ganancia excluye el IVA.

Por ejemplo, con $120 de costo unitario, 40 % de margen y 16 % de IVA, el precio es $232. De ese importe, $32 corresponden al impuesto y $80 a la ganancia.

## Datos locales

La aplicación conserva el borrador, los perfiles y el historial en el almacenamiento local del navegador. No se envían a GitHub. Al cambiar de navegador, dispositivo, dirección o ubicación del archivo, los datos pueden dejar de estar disponibles. El modo privado y la eliminación de los datos del navegador pueden borrar el historial.

Usa **Datos fijos → Tarifas → Exportar datos** para respaldar los perfiles y tarifas en JSON. Para recuperarlos, elige **Importar datos**, revisa los valores y pulsa **Guardar datos fijos**. El historial no se incluye en el respaldo. Conserva copias PDF de las cotizaciones que necesites.

## Desarrollo

Usa Node.js 22.12 o posterior y npm.

```sh
npm ci
npm test
npm run dev
```

`npm run build` genera la aplicación en `dist/index.html` y una copia descargable en `dist/Capa3D.html`. Para actualizar el archivo de distribución del repositorio, copia esa última versión a la raíz. Ejecuta `npm run preview` para verificar la compilación.
