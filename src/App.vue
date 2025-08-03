<script setup lang="ts">
import Form from './components/Form.vue'
</script>

<template>
  <div class="max-w-3xl mx-auto p-6 space-y-10">
    <h2 class="text-2xl font-bold mb-6">Create PDF</h2>
    <Form />
    <iframe
      id="pdfPreview"
      class="w-full h-[500px] border border-gray-300 mt-6 rounded-md"
    ></iframe>
  </div>
</template>

<style scoped>
</style>
