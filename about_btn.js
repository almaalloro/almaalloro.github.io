
const toggle_btn = document.querySelector('.about')
let isOn = false


  toggle_btn.addEventListener("click", function(){

    if (isOn){
  document.querySelector('.about_slide').style.display="none"
    }
    else {
      document.querySelector('.about_slide').style.display="block"
    }

    isOn=!isOn

  })
