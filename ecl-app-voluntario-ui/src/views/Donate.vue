<template>
    <Navbar />
    <div class="help-page bg-white min-h-screen" style="background-image: url('/fondo1.avif');">
        <div class="container mx-auto p-6   rounded-lg">
            <h1 class="text-3xl font-bold mb-4 mt-4">Página de Ayuda</h1>
            <div class="bg-white p-6 rounded-lg shadow-md">
                <h2 class="text-2xl font-semibold mb-2">Información Importante</h2>
                <p class="mb-4">
                    Esta página tiene como objetivo proporcionar información importante para los donantes y las personas
                    que desean ayudar en situaciones de catástrofe. Aquí encontrarás detalles sobre qué artículos son
                    más necesarios y cómo puedes contribuir.
                </p>

                <h2 class="text-2xl font-semibold mb-2">¿Qué Puedes Donar?</h2>
                <ul class="list-disc list-inside mb-4">
                    <li>Ropa: abrigos, suéteres, pantalones, camisas, ropa interior nueva, calcetines, etc.</li>
                    <li>Comida: alimentos no perecederos como arroz, pasta, latas de comida, aceite, sal, etc.</li>
                    <li>Agua: botellas de agua y otros líquidos necesarios.</li>
                    <li>Medicamentos: primeros auxilios, analgésicos, vendas, alcohol, etc.</li>
                </ul>

                <h2 class="text-2xl font-semibold mb-2">Cómo Donar</h2>
                <p class="mb-4">
                    Puedes acercarte a los puntos de acopio señalados en el mapa de la página principal y entregar tus
                    donaciones personalmente.
                </p>

                <h2 class="text-2xl font-semibold mb-2">Contacto</h2>
                <p>
                    Si tienes alguna pregunta o necesitas más información, no dudes en ponerte en contacto con nosotros a
                    través
                    de nuestras redes sociales.
                </p>
            </div>
        </div>
    </div>
</template>

<script>
import Navbar from '../components/navbar/Navbar.vue';

export default {
    components: {
        Navbar
    }
};
</script>
