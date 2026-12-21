import axios from 'axios'
import {preview} from './preview'
export const API = '/api'
export const api = axios.create({baseURL:API,adapter:preview})
