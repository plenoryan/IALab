import {T,soft,clamp} from './base.js'

// Segundo, luz de recorte, difusor, teto e luz tangente.
const pal=[
 [0,    '06091B','0B1A4D','245EFF','2D4CF0'],
 [1.36, '191662','355CEE','A0DDFF','E42BA7'],
 [2.13, 'DDDFFF','FAFCFF','FFFFFF','AAE6FF'],
 [2.88, 'BACFFD','F7FBFF','FFFFFF','E4BFE5'],
 [3.6,  '310F4A','170C36','673CC4','EF1799'],
 [4.28, '060A28','0A1536','193E93','4921DD'],
 [5.16, '083B80','2858AE','8BE4FF','1E43F4'],
 [5.72, 'E0EBFF','FFFFFF','FFFFFF','A2DFFD'],
 [7.7,  'F6F7FC','E6F3FF','FFFFFF','ACBCFE'],
 [10.16,'1F1B73','4D6EED','B9DAFF','F363B3'],
 [11.8, '100B31','1B1956','1E6EEB','892798'],
 [13.31,'CAAFF5','FFFDFF','F9FFFF','95BEF9'],
 [14.85,'B3CEFF','F8FCFF','FFFFFF','60BAFB'],
 [15.62,'5D84E3','A5E5FA','E9FEFF','285AF1'],
 [17.91,'ABCCFF','F1F7FF','FFFFFF','8BDCFF'],
 [18.44,'040820','0A1754','25378D','242ADB'],
 [19.47,'060C21','0C1A3E','066AFD','00CBFF'],
 [20.13,'050F25','202465','2A57DD','55E2FE'],
 [20.97,'084781','747AE5','ADEFFF','60E3FF'],
 [21.59,'1E1876','3B3FBF','707BFF','ED2C9C'],
 [22.04,'04071A','150C35','5A2BB0','DD2384'],
 [22.40,'02030D','040A1A','192055','1B49CE'],
 [22.72,'060A19','131848','274CB9','194D96'],
 [23.27,'02031A','121539','623198','C71B71'],
 [23.71,'030617','090D31','173AB1','1F4AAA'],
 [24.56,'010512','040B25','0A3183','07608F']
].map(([t,...colors])=>[t,...colors.map(x=>new T.Vector3(...x.match(/../g).map(y=>parseInt(y,16)/255)))])
export function iluminar(uniforms,t){
 let i=0;while(i<pal.length-2&&pal[i+1][0]<t)i++
 const a=pal[i],b=pal[i+1],q=soft(t,a[0],b[0])
 for(let [j,key] of ['deep','mid','high','accent'].entries())uniforms[key].value.lerpVectors(a[j+1],b[j+1],q)
 uniforms.wall.value=t
}
