import Header from '../components/Header';

const STEPS: [string, string][] = [
  ['El objetivo', 'Completar la grilla: cada columna es una posición (A, B, C…) y cada fila, un dato. Con las pistas alcanza, no hace falta adivinar.'],
  ['Cómo se marca', 'Tocá una celda y elegí la opción. Si está mal, perdés una vida. Con 0 vidas podés seguir pagando o reiniciar gratis.'],
  ['Las pistas', 'Tocá una pista para leerla grande. Se ponen en verde cuando ya quedaron resueltas.'],
  ['Celdas especiales', 'Una celda con diagonal lleva dos personas. El marco de color une dos columnas que comparten la opción. El candado se abre al completar otras celdas.'],
  ['Saber del tema', 'Algunas pistas usan lo que sabés de la categoría. Son un atajo: el caso se resuelve igual sin ellas.'],
  ['Los botones', 'El lápiz anota posibilidades, la esponja las borra y la lamparita revela una celda a cambio de monedas.'],
  ['Modo Culpable', 'Desapareció algo. Completá la grilla, leé las declaraciones de los testigos y acusá a una persona. Acusar mal cuesta una vida.'],
  ['Contrarreloj', 'Casos chicos seguidos. Cada uno resuelto suma tiempo y cada error resta. Al terminar ganás monedas por cada caso.'],
  ['Otros juegos', 'El sospechoso, Línea de tiempo y El intruso no usan la grilla: son rondas cortas que también dan monedas.'],
  ['Monedas y racha', 'Cada caso nuevo da monedas. Sin errores hay premio extra, y la racha lo agranda.'],
];

export default function HelpPage() {
  return (
    <main className="mx-auto max-w-2xl pb-6">
      <Header title="Cómo se juega" back="#/" />
      <ul className="mx-3 flex flex-col gap-3">
        {STEPS.map(([title, text]) => (
          <li key={title} className="rounded-2xl bg-cream p-4 text-ink">
            <h2 className="text-lg font-extrabold">{title}</h2>
            <p className="font-semibold">{text}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
