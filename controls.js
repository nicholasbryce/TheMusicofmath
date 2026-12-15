// Use the same numeric controls for the permanent panel and generated voice/routing rows.
let serial=0;
function numberControl(input){
  if(input.closest(".stepper")) return;
  const label=input.closest("label");
  const title=label?.textContent.trim() || input.labels?.[0]?.textContent || "value";
  const group=document.createElement("span");
  group.className="stepper";
  if(label){
    // Keep the two spin buttons outside the input's label.
    const row=document.createElement("div");
    row.className="number-row";
    label.replaceWith(row);
    if(label.id){row.id=label.id;label.removeAttribute("id");}
    input.id||="number-"+(++serial);
    label.htmlFor=input.id;
    row.append(label,group);
  }else input.before(group);
  const step=direction=>{
    const button=document.createElement("button");
    button.type="button";
    button.textContent=direction===1?"+":"−";
    button.setAttribute("aria-label",(direction===1?"Increase ":"Decrease ")+title);
    button.onclick=()=>{
      const previous=input.value;
      if(direction===1) input.stepUp(); else input.stepDown();
      if(input.value!==previous){
        input.dispatchEvent(new Event("input",{bubbles:true}));
        input.dispatchEvent(new Event("change",{bubbles:true}));
      }
    };
    return button;
  };
  group.append(step(-1),input,step(1));
}
function enhance(root){
  root.querySelectorAll('input[type="number"]').forEach(numberControl);
}
enhance(document);
const observer=new MutationObserver(()=>enhance(document));
for(const id of ["voice-list","routing-list","exhibit-parameters"]){
  observer.observe(document.getElementById(id),{childList:true});
}
