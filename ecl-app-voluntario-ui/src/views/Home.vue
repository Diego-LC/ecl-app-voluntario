<template>
    <div>
        <Navbar />
        <div class="flex flex-col items-center" style="background-image: url('/fondo1.avif');">
            <!-- Carrusel -->
            <div class="w-full max-w-ful mt-4">
                <div class="relative">
                    <div v-for="(slide, index) in slides" :key="index" v-show="index === currentSlide"
                        class="p-4 bg-white rounded">
                        <img :src="slide.image" :alt="slide.title" class="w-full h-96 rounded object-cover" />
                        <h3 class="mt-2 text-center text-lg font-semibold">{{ slide.title }}</h3>
                        <p class="mt-1 text-center">{{ slide.description }}</p>
                    </div>
                    <button @click="prevSlide"
                        class="absolute left-0 top-1/2 transform -translate-y-1/2 p-2 bg-gray-700 text-white rounded-full focus:outline-none">
                        &#10094;
                    </button>
                    <button @click="nextSlide"
                        class="absolute right-0 top-1/2 transform -translate-y-1/2 p-2 bg-gray-700 text-white rounded-full focus:outline-none">
                        &#10095;
                    </button>
                </div>
            </div>
            <!-- Sección  informacion-->
            <div class="w-11/12 mx-auto mt-6 pb-6">
                <h2 class="text-xl font-semibold mb-2">Puedes ayudar con</h2>
                <div class="grid grid-cols-3 gap-4">
                    <div class="bg-white p-4 shadow-md rounded-md">
                        <p class="text-xl font-semibold mb-2"> Ropa</p>
                        <p> Puedes donar toda la ropa en perfecto estado que tengas </p>
                    </div>
                    <div class="bg-white p-4 shadow-md rounded-md">
                        <p class="text-xl font-semibold mb-2"> Alimentos</p>
                        <p> Asegúrate de que los alimentos estén en buen estado y dentro de su fecha de caducidad. </p>
                    </div>
                    <div class="bg-white p-4 shadow-md rounded-md">
                        <p class="text-xl font-semibold mb-2"> Material de construcción</p>
                        <p> Asegúrate de que los materiales estén en buenas condiciones y listos para ser utilizados. </p>
                    </div>
                </div>
                <h1 class="items-center text-center mt-6 font-bold">Acércate a una de las ubicaciones más cercanas para
                    ayudar</h1>
            </div>


            <!-- Sección adicional -->
            <div class="w-full mt-20 bg-gray-200 p-12">
                <h2 class="text-3xl font-bold text-center mb-4">Sección de Información</h2>
                <p class="text-lg text-center">
                    Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et
                    dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip
                    ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu
                    fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia
                    deserunt mollit anim id est laborum.
                </p>
            </div>


            <div class="border-t w-full border-gray-600 mt-4 pt-4 text-center flex justify-between">
                <ul class="flex gap-12 mx-5 pb-2">
                    <li class=""><svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"
                            class="text-black fill-current">
                            <path fill-rule="evenodd"
                                d="M8 8.67h5.67l3.3 4.6 4.38-4.58h2.19l-5.62 5.9L24 23.07h-5.72l-3.52-4.96-4.72 4.98H8l5.81-6.3L8 8.67zm3.1 1.59 7.96 11.12h1.79l-8-11.12H11.1zM16 32C7.18 32 0 24.82 0 16S7.18 0 16 0s16 7.18 16 16-7.18 16-16 16zM16 .67C7.54.67.67 7.55.67 16S7.55 31.33 16 31.33A15.34 15.34 0 0 0 16 .67z"
                                clip-rule="evenodd"></path>
                        </svg></li>
                    <li><svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32 "
                            class="text-black fill-current">
                            <path
                                d="M16 32A16 16 0 0 1 0 16 16 16 0 0 1 16 0a16 16 0 0 1 16 16 16 16 0 0 1-16 16Zm0-31A15 15 0 0 0 1 16a15 15 0 0 0 15 15 15 15 0 0 0 15-15A15 15 0 0 0 16 1Z">
                            </path>
                            <path
                                d="M12.94 16.39a3.15 3.15 0 0 0 3.15 3.15 3.15 3.15 0 0 0 3.14-3.15 3.15 3.15 0 0 0-3.14-3.15 3.15 3.15 0 0 0-3.15 3.15Zm-1.71 0a4.86 4.86 0 0 1 4.86-4.85 4.85 4.85 0 0 1 4.85 4.85 4.85 4.85 0 0 1-4.85 4.85 4.86 4.86 0 0 1-4.86-4.85Zm8.76 5a1.12 1.12 0 0 1 .2-.63 1.13 1.13 0 0 1 .5-.42 1.15 1.15 0 0 1 .66-.06 1.1 1.1 0 0 1 .58.31 1.1 1.1 0 0 1 .31.58 1.19 1.19 0 0 1-.06.65 1.17 1.17 0 0 1-.42.51 1.11 1.11 0 0 1-.63.19 1.14 1.14 0 0 1-.8-.33 1.1 1.1 0 0 1-.34-.74ZM12.27 8.66a5.29 5.29 0 0 0-1.76.32 2.9 2.9 0 0 0-1.08.71 2.9 2.9 0 0 0-.71 1.08 5.29 5.29 0 0 0-.32 1.76c0 1-.06 1.29-.06 3.82s0 2.82.06 3.81a5.17 5.17 0 0 0 .32 1.76 3 3 0 0 0 .71 1.09 2.88 2.88 0 0 0 1.08.7 5.22 5.22 0 0 0 1.76.33h7.63a5.22 5.22 0 0 0 1.76-.33 2.88 2.88 0 0 0 1.08-.66 2.94 2.94 0 0 0 .71-1.09 5.36 5.36 0 0 0 .29-1.76v-7.63a5.49 5.49 0 0 0-.33-1.76 2.9 2.9 0 0 0-.67-1.08 2.9 2.9 0 0 0-1.08-.71 5.29 5.29 0 0 0-1.76-.32c-1 0-1.29-.06-3.81-.06s-2.83.01-3.82.06Zm-.08 17.08a7.08 7.08 0 0 1-2.29-.44 4.76 4.76 0 0 1-1.68-1.09 4.72 4.72 0 0 1-1.09-1.67 7.21 7.21 0 0 1-.44-2.3v-7.79a7.14 7.14 0 0 1 .44-2.29 4.64 4.64 0 0 1 1.09-1.67A4.54 4.54 0 0 1 9.9 7.45a6.58 6.58 0 0 1 2.29-.44c1 0 1.33-.06 3.9-.06s2.88 0 3.89.06a6.58 6.58 0 0 1 2.29.44 4.62 4.62 0 0 1 1.68 1.09 4.77 4.77 0 0 1 1.09 1.67 7.14 7.14 0 0 1 .44 2.24c0 1 .05 1.33.05 3.9s0 2.88-.05 3.89a7.21 7.21 0 0 1-.44 2.3 4.86 4.86 0 0 1-1.09 1.67 4.76 4.76 0 0 1-1.68 1.09 7.08 7.08 0 0 1-2.29.44c-1 0-1.33.05-3.89.05s-2.89.03-3.9-.01Z">
                            </path>
                        </svg></li>

                </ul>
                <p>&copy; 2024 Emergencias Chile. Todos los derechos reservados.</p>
            </div>
        </div>
    </div>
</template>
  
<script>
import Navbar from '../components/navbar/Navbar.vue';

export default {
    components: {
        Navbar
    },
    data() {
        return {
            currentSlide: 0,
            slides: [
                {
                    image: 'https://www.cruzroja.cl/wp-content/uploads/2021/05/10-new.jpg',
                    //  title: 'Slide 1',
                    // description: 'lorem ipsum dolor sit amet'
                },
                {
                    image: 'https://www.cruzroja.cl/wp-content/uploads/2021/05/9-new.jpg',
                    //title: 'Slide 2',
                },
                {
                    image: 'https://via.placeholder.com/600x400?text=Slide+3',
                    // title: 'Slide 3',
                }
            ],
            newsList: [
                {
                    image: 'https://via.placeholder.com/300x200?text=News+1',
                    title: 'News 1',
                    description: 'Description for news 1'
                },
                {
                    image: 'https://via.placeholder.com/300x200?text=News+2',
                    title: 'News 2',
                    description: 'Description for news 2'
                },
                {
                    image: 'https://via.placeholder.com/300x200?text=News+3',
                    title: 'News 3',
                    description: 'Description for news 3'
                }
            ],
        };
    },
    methods: {
        prevSlide() {
            this.currentSlide = (this.currentSlide + this.slides.length - 1) % this.slides.length;
        },
        nextSlide() {
            this.currentSlide = (this.currentSlide + 1) % this.slides.length;
        }
    }
};
</script>
  
<style scoped></style>
  