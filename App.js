import { useState, useEffect } from "react"
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from "react-native"
import { Accelerometer } from "expo-sensors"

const S = Dimensions.get("window")
const WID = S.width
const HEI = S.height

// changed sizes
const PLAYER_SZ = 70
const ENEMY_W = 50
const ENEMY_H = 55


export default function App(){

  const [xspot, setXspot] = useState( (WID-PLAYER_SZ)/2 )
  const [fallList, setFallList] = useState([])
  const [lost, setLost] = useState(false)


  const redo = ()=>{ 
      setFallList([]) 
      setLost(false)
  }




  // tilt movement (messy)
  useEffect(()=>{

    Accelerometer.setUpdateInterval(17)

    const hm = Accelerometer.addListener((d)=>{
      setXspot(n=>{
        let k = n + d.x * 33
        if(k<0) k=0
        if(k > WID-PLAYER_SZ) k = WID-PLAYER_SZ
        return k
      })
    })

    return ()=>hm.remove()
  },[])




  // spawner
  useEffect(()=>{
      if(lost) return
      const sp = setInterval(()=>{
          setFallList(o=>[...o, {
            i:Math.random()*500000,
            xx: Math.random()*(WID-ENEMY_W),
            yy: HEI + 60
          }])
      }, 760)
      return ()=>clearInterval(sp)
  }, [lost])




  // gravity-ish
  useEffect(()=>{
    if(lost) return
    const ttt = setInterval(()=>{
        setFallList(ar=> ar.map(item=>{
            return {...item, yy:item.yy-14}
        }).filter(it=>it.yy>-80))
    }, 44)
    return ()=>clearInterval(ttt)
  }, [lost])






  // collision sloppy check
  useEffect(()=>{

      const L = xspot
      const R = xspot + PLAYER_SZ
      const PB = 30
      const PT = PB + PLAYER_SZ

      fallList.forEach(b=>{

        const bL = b.xx
        const bR = b.xx + ENEMY_W
        const bB = b.yy
        const bT = b.yy + ENEMY_H

        if( (bR>L && bL<R) && (bT>=PB && bB<=PT) ){
            setLost(true)
        }
      })

  },[fallList, xspot])






  return(
    <TouchableOpacity onPress={redo} style={styles.all} activeOpacity={1}>

      {fallList.map(bl=>(
        <View key={bl.i} style={[
          styles.e,
          {left:bl.xx, bottom:bl.yy}
        ]}/>
      ))}

      {!lost && (
        <View style={[styles.p, {left:xspot}]} />
      )}

      {lost && <Text style={styles.dead}>You Lost (Tap)</Text>}

      <Text style={styles.txt}>Tilt to Move</Text>

    </TouchableOpacity>
  )
}




const styles = StyleSheet.create({
  all:{
    flex:1,
    backgroundColor:"#111",
    justifyContent:"flex-end"
  },

  p:{
    position:"absolute",
    bottom:30,
    width:PLAYER_SZ,
    height:PLAYER_SZ,
    backgroundColor:"#00f8ff",
    borderColor:"#fff",
    borderWidth:2,
    borderRadius:5
  },

  e:{
    position:"absolute",
    width:ENEMY_W,
    height:ENEMY_H,
    backgroundColor:"#ff3333",
    borderRadius:6
  },

  dead:{
    position:"absolute",
    top: HEI/2 - 35,
    color:"#fff",
    fontSize:26
  },

  txt:{
    position:"absolute",
    top:45,
    color:"#ccc"
  }
})