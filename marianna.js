// Cue times in seconds. The boolean selects Šebestián's camera and jaw.
const opening=[0,false,'Opravdu už vyrážíš na tu dalekou cestu, Šebestiáne?']
const home='Domluvili jsme se, že tu zůstaneš bydlet až do konce života,'
const promise='ať máš svůj domov a jistotu.'
const thanks='Děkuju ti, bratře.'
const prayer='Budu se tu modlit, abys nám všem přinesl'
const wishes='jen samé dobré zprávy a knížky.'
const reunion='Až se vrátím, zas spolu posedíme.'
const goodbye='Opatruj se tady doma, Marianko!'

const before={file:'marianna-before.mp3',duration:29.012,lines:[
 opening,
 [3.94,true,'Vyrážím, Marianko.'],
 [5.84,true,'Za chvíli ještě zajdu za Tomášem a předám mu klíče od domu.'],
 [9.84,true,'Jako podmínku jsem si dal, že tu zůstaneš bydlet až do konce života,'],
 [14.2,true,promise],
 [16.62,false,thanks],
 [18.42,false,prayer],
 [21.25,false,wishes],
 [24,true,reunion],
 [26.88,true,goodbye]
]}
const after={file:'marianna-after.mp3',duration:27.716,lines:[
 opening,
 [3.94,true,'Vyrážím, Marianko.'],
 [6.05,true,'Právě jsem předal klíče od domu Tomášovi.'],
 [8.93,true,home],
 [12.67,true,promise],
 [15.32,false,thanks],
 [17.12,false,prayer],
 [19.95,false,wishes],
 [22.7,true,reunion],
 [25.58,true,goodbye]
]}
export const familyDialogue=handedOver=>handedOver?after:before
