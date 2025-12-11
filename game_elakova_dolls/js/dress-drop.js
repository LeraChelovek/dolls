function dragStart(e) {
    //Save selected dress
    e.dataTransfer.setData("img-id", e.currentTarget.dataset.id);
}
function drag(e) {
    e.preventDefault();
}
function dragEnd(e) {

}
function drop(e) {
    e.preventDefault();

    const dress = new Dress(e.dataTransfer.getData("img-id"), currentColor);

    addDress(dress);
}

function dragover(e) {
    e.preventDefault();
}


document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".doll").forEach((elem) => {
        elem.addEventListener("drop", drop);
        elem.addEventListener("dragover", dragover);
    });
    document.querySelectorAll(".dress").forEach((elem) => {
        elem.addEventListener("dragstart", dragStart);
        elem.addEventListener("drag", drag);
        elem.addEventListener("dragend", dragEnd);
        elem.draggable = true;
    });
});
