// Tempo (s) de cada momento. Trilha em 120 BPM: cada corte cai numa batida (0,5 s).
// As falas entram nestes mesmos pontos: ver FALAS (arquivo, corte de, corte ate, entra em).
export const DUR=34.5;
export const S={1:0,2:2.5,3:5,4:9.5,41:12,5:15.5,51:16.75,52:18,6:19.5,7:22.5,8:27.5};
export const T={
 parado:.12,ninguem:.95,ve:1.32,salto:1.95,
 em:2.62,mov:2.82,b1:3,b2:3.25,b3:3.5,ninguem2:3.42,esquece:3.72,zoom:4.5,
 todo:5.2,suamarca:6,disputa:6.5,centenas:7.6,outras:8.25,wipe:9.06,
 eu:9.62,ideias:10.28,animacoes:10.75,lanca:11.68,prendem:12.12,olhar:12.6,trava:12.85,pisca:13.35,contam:13.55,historia:14.1,segundos:14.55,
 logos:15.55,anuncios:16.8,videos:18.05,sai:19.14,
 sua:19.68,pronta:20.5,mover:21.25,liga:21.5,
 chama:22.65,direct:23.1,zap:24.05,bio:25.1,vem:25.78,orc:26.5,clica:27.15,
 garanto:27.65,preco:28.55,valer:29.2,pena:29.55,ponto:30,cta:30.5,clique:31.25,logo:32};
export const FALAS=[[1,0,1.62,.05],[2,0,1.75,2.6],[3,0,3.85,5.15],[4,0,2.07,9.6],[4,2.07,3.3,11.86],[4,3.3,5.45,13.25],[5,0,.6,15.55],[5,.6,1.46,16.7],[5,1.46,2.95,17.89],[6,0,2.2,19.65],[7,0,.97,22.55],[7,.97,1.87,24.12],[7,1.87,4.1,25.09],[8,0,.68,27.6],[8,.68,2.45,28.38]];
// trechos com deslocamento extremo (pecas voando pela tela)
export const FAST2=[[0,.3],[1.95,2.65],[15.5,15.95],[16.55,16.95],[17.8,18.2],[31.45,32.15]];
// trechos rapidos: mais amostras de desfoque
export const FAST=[[0,.45],[1.2,1.6],[1.85,3.65],[4.55,5.15],[8.6,9.95],[10.7,11.1],[11.6,12.35],[13.3,13.75],[15.3,16.05],[16.5,17.2],[17.75,18.5],[19.1,19.9],[21.4,21.95],[22.35,23.05],[23.85,24.45],[27.1,27.75],[29.35,30.2],[30.45,30.8],[31.3,32.55]];
