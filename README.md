# Capa3D

Cotizador en pesos mexicanos para trabajos de impresión FDM y de resina. Permite presupuestar piezas individuales o lotes, comparar márgenes y entregar una cotización al cliente.

## Empezar

1. [Descarga Capa3D.html](https://github.com/eguiajosue/calculadora-3d/raw/refs/heads/main/Capa3D.html). Si tu navegador muestra código, guarda el archivo con extensión .html y ábrelo con un navegador moderno. La copia incluye las fuentes y la ilustración y funciona sin conexión.
2. En **Datos fijos**, sustituye las tarifas de ejemplo, configura tus perfiles de material e impresora y guarda los cambios. El IVA empieza en 0 % y el margen en 40 %.
3. Elige la tecnología y el modo de producción. En un lote, **Por pieza** multiplica material, tiempos y artículos por el número de piezas. **Total del lote** interpreta esas mismas entradas como totales del pedido. Cambiar de modo reinterpreta los valores escritos.
4. Añade los consumos, tiempos y artículos. Ajusta el margen o fija un precio final por pieza. Guarda una copia en **Historial**. Usa el botón de impresora para imprimir o guardar un PDF sin costos internos.

## Cálculo

En **Datos fijos** configura materiales, impresora, tarifa eléctrica, minutos de trabajo y empaque por pieza. Para cotizar con esos valores basta con ingresar el peso y el tiempo de impresión del laminador.

- Cada filamento cuesta los gramos consumidos por su precio por kg dividido entre 1000. En **Purgas y soportes** elige un porcentaje extra o gramos adicionales por filamento. Si el laminador ya los incluyó, deja el extra en cero. Para resina se usan ml y precio por litro.
- La electricidad se calcula multiplicando las horas de impresión por la potencia en watts dividida entre 1000 y por la tarifa del kWh. El desgaste se cobra por hora e incluye consumibles y amortización.
- La tarifa de mano de obra se multiplica por los minutos de preparación, retiro y acabado divididos entre 60. Al dejar el tiempo vacío se usan los minutos predeterminados por pieza. El tiempo escrito los sustituye según el modo del lote.
- Se suman los componentes, el empaque fijo por pieza y los artículos adicionales. La reserva por fallos y los gastos indirectos se calculan por separado como porcentajes de la suma de costos directos.

En **Ajustes de producción** puedes elegir la base de la ganancia. Con un costo de $100, un objetivo del 40 % y sin IVA ni comisión, la opción **Costo total** sugiere $140 y **Venta sin IVA** sugiere $166.67. Las cotizaciones guardadas con la versión anterior conservan el cálculo sobre venta.

Cuando hay comisión, el precio sugerido cubre el porcentaje que se descontará de la venta, según la base elegida con o sin IVA. La ganancia se obtiene descontando del cobro el IVA, la comisión y los costos de producción. Si fijas un precio manual, indica el precio final por pieza con IVA. El total es el precio unitario redondeado a centavos por la cantidad de piezas.

## Datos locales

La aplicación conserva el borrador, los perfiles y el historial en el almacenamiento local del navegador. No se envían a GitHub. Al cambiar de navegador, dispositivo, dirección o ubicación del archivo, los datos pueden dejar de estar disponibles. El modo privado y la eliminación de los datos del navegador pueden borrar el historial.

Usa **Datos fijos → Tarifas → Exportar datos** para respaldar los perfiles y tarifas en JSON. Para recuperarlos, elige **Importar datos**, revisa los valores y pulsa **Guardar datos fijos**. El historial no se incluye en el respaldo. Conserva copias PDF de las cotizaciones que necesites.

## Desarrollo

La interfaz usa shadcn/ui (New York), Radix UI, Tailwind CSS 4 y Lucide. Los componentes de shadcn/ui están en `src/components/ui` y la configuración del registro en `components.json`. El tema y los estilos del cotizador están en `src/style.css`.

Usa Node.js 22.12 o posterior y npm.

```sh
npm ci
npm test
npm run dev
```

`npm run build` genera la aplicación en `dist/index.html` y una copia descargable en `dist/Capa3D.html`. Para actualizar el archivo de distribución del repositorio, copia esa última versión a la raíz. Ejecuta `npm run preview` para verificar la compilación.
