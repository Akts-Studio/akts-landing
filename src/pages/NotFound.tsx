import { Sade } from '@/components'

export default function NotFound() {
  return (
    <Sade>
      <h1>Bu sayfa yerinde yok.</h1>
      <p className="giris">Aradığın sayfa taşınmış ya da hiç var olmamış olabilir.</p>
      <p className="sira"><a className="dugme" href={import.meta.env.BASE_URL}>Ana sayfa</a></p>
    </Sade>
  )
}
