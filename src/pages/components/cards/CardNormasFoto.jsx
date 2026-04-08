
const CardNormasFoto = () => {
    return (
        <div>
                <ol className="list-group list-group-numbered">
                    <li className="list-group-item">
                        <strong>Fondo claro y liso</strong>
                        <ul className="mt-2">
                            <li>Blancos, grises o celestes suaves.</li>
                            <li>Sin objetos, cuadros ni ventanas detrás.</li>
                        </ul>
                    </li>

                    <li className="list-group-item">
                        <strong>Iluminación uniforme</strong>
                        <ul className="mt-2">
                            <li>Luz de frente, sin sombras fuertes ni contraluz.</li>
                        </ul>
                    </li>

                    <li className="list-group-item">
                        <strong>Encuadre tipo pasaporte</strong>
                        <ul className="mt-2">
                            <li>Orientación vertical.</li>
                            <li>Cabeza y hombros centrados; la cara debe ocupar 70 - 80% de la altura.</li>
                            <li>Dejar un pequeño espacio sobre la cabeza.</li>
                        </ul>
                    </li>

                    <li className="list-group-item">
                        <strong>Posición y expresión</strong>
                        <ul className="mt-2">
                            <li>Mirar a la cámara, ojos abiertos, rostro completo visible.</li>
                            <li>Expresión neutra o leve sonrisa; sin filtros, marcos ni emojis.</li>
                        </ul>
                    </li>

                    <li className="list-group-item">
                        <strong>Vestimenta y accesorios</strong>
                        <ul className="mt-2">
                            <li>Ropa neutra y sin textos grandes.</li>
                            <li>
                                Sin gorras, lentes oscuros ni audífonos (salvo por motivos
                                médicos o religiosos, que deben mantenerse visibles).
                            </li>
                        </ul>
                    </li>
                </ol>
            <div className="p-2">
                <div className="alert alert-warning rounded-3" role="alert">
                    ⚠️ <strong>Importante:</strong> De no cumplir con estas normas, la
                    Universidad le solicitará que cargue una foto adecuada.
                </div>
            </div>
        </div>
    )
}

export default CardNormasFoto