<script lang="ts" setup>
import ScoringSingle from '../ScoringSingle.vue'
import { mibApi } from '@/services/scoring'
</script>
<template><ScoringSingle title="МИБ" :fetch-one="mibApi.get" /></template>
