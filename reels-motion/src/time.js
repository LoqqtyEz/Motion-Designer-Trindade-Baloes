// Tempo (s) de cada momento. Trilha em 120 BPM: cada corte cai numa batida (0,5 s).
// A locucao e a gravacao em audio/voz/locucao.wav; FALAS diz qual trecho entra em que segundo.
// So as pausas entre as frases mudam: a velocidade da voz nunca e alterada.
export const DUR=31.5;
export const S={1:0,2:2,3:4.5,4:8.5,41:10.5,5:13.5,51:14.75,52:16,6:17.5,7:20,8:24.5};
export const T={
 parado:.05,ninguem:.46,ve:.84,salto:1.45,
 em:2.06,mov:2.26,b1:2.5,b2:2.75,b3:3,ninguem2:2.90,esquece:3.28,zoom:4,
 todo:4.48,suamarca:5.12,disputa:5.52,centenas:6.62,outras:7.32,wipe:7.98,
 eu:8.62,ideias:9.10,animacoes:9.62,lanca:10.18,prendem:10.64,olhar:11.02,trava:11.24,pisca:11.50,contam:11.66,historia:12.10,segundos:12.50,
 logos:13.60,anuncios:14.76,videos:16.02,sai:17.14,
 sua:17.62,pronta:18.24,mover:18.78,liga:19,
 chama:20.12,direct:20.46,zap:21.30,bio:22.10,vem:22.90,orc:23.62,clica:24.18,
 garanto:24.62,preco:25.48,valer:26.24,pena:26.58,ponto:27,cta:27.5,clique:28.25,logo:29};
// [de, ate, entra em] em segundos, sobre a gravacao original
export const FALAS=[[0,1.34,.05],[1.54,3.64,2.01],[3.92,7.62,4.34],[7.76,9.62,8.48],[9.70,10.78,10.40],[10.79,12.76,11.53],[12.92,13.57,13.52],[13.57,14.30,14.65],[14.30,15.42,15.90],[15.56,17.34,17.49],[17.52,18.555,19.97],[18.555,19.92,21.19],[19.97,21.48,22.77],[21.60,22.46,24.50],[22.50,24.26,25.34]];
// trechos com deslocamento extremo (pecas voando pela tela)
export const FAST2=[[0,.3],[1.45,2.15],[13.5,13.95],[14.55,14.95],[15.8,16.2],[28.45,29.15]];
// trechos rapidos: mais amostras de desfoque
export const FAST=[[0,.45],[.7,1.1],[1.35,3.15],[4.05,4.65],[7.5,8.95],[9.55,9.95],[10.1,10.85],[11.45,11.9],[13.3,14.05],[14.5,15.2],[15.75,16.5],[17.1,17.9],[18.9,19.45],[19.85,20.55],[21.1,21.7],[24.1,24.75],[26.35,27.2],[27.45,27.8],[28.3,29.55]];
