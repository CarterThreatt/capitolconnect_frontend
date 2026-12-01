import "./MonumentDialog.css";
import "../button/Button.css";
import axios from "axios";
import { useState } from "react";
import { API_URL } from "../../config";
import Dialog from "../dialog/Dialog";
import Badge from "../feature-card/Badge";
import FeatureDetail from "../feature-card/FeatureDetail";
import Callout from "../callout/Callout";
import Button from "../button/Button";
import FormResult from "../contact-form/FormResult";
import AddMonumentForm from "../add-monument/AddMonumentForm";
import { serverMessage } from "../add-monument/validateMonument";

// Shows everything about one stop, and lets the user edit it or delete it.
// onEdited and onDeleted tell the page what the server did so the list stays up to date.
const MonumentDialog = (props) => {
    const monument = props.monument;

    // which screen the box shows: "view", "edit", "confirm" (are you sure?) or "deleted"
    const [mode, setMode] = useState("view");
    // the message that tells the user how an edit or a delete went
    const [result, setResult] = useState({ type: "", text: "" });
    const [deleting, setDeleting] = useState(false);

    const details = [
        { label: "HOURS", value: monument.hours },
        { label: "TICKETS", value: monument.tickets },
        { label: "NEAREST METRO", value: monument.metro },
        { label: "TIME NEEDED", value: monument.time_needed }
    ].filter((detail) => detail.value);

    const startEdit = () => {
        setResult({ type: "", text: "" });
        setMode("edit");
    };

    const startDelete = () => {
        setResult({ type: "", text: "" });
        setMode("confirm");
    };

    // the form calls this when the server answered 200 for the edit
    const finishEdit = (editedMonument) => {
        props.onEdited(editedMonument);
        setResult({ type: "success", text: "Saved! " + editedMonument.name + " is updated, here and in the list." });
        setMode("view");
    };

    const deleteMonument = async () => {
        setDeleting(true);
        setResult({ type: "pending", text: "Deleting the stop..." });

        try {
            const response = await axios.delete(API_URL + "/api/monuments/" + monument._id);

            // a 200 means the server removed it, so take it out of the list too
            if (response.status == 200) {
                props.onDeleted(monument._id);
                setResult({ type: "success", text: monument.name + " was deleted. It is gone from the list." });
                setMode("deleted");
            }
        } catch (error) {
            setResult({ type: "error", text: serverMessage(error, "Sorry, the stop could not be deleted. Please try again.") });
        }

        setDeleting(false);
    };

    const banner = result.text && (
        <div className="monument-dialog-result">
            <FormResult type={result.type} text={result.text} />
        </div>
    );

    if (mode == "edit") {
        return (
            <Dialog eyebrow="EDIT STOP" title={monument.name} closeDialog={props.closeDialog}>
                <AddMonumentForm monument={monument} onSaved={finishEdit} onCancel={() => setMode("view")} />
            </Dialog>
        );
    }

    if (mode == "confirm") {
        return (
            <Dialog eyebrow="DELETE STOP" title="Delete this stop?" closeDialog={props.closeDialog}>
                <p className="monument-dialog-description">
                    {monument.name} will be removed from the guide for everyone. This can't be undone.
                </p>
                {banner}
                <div className="monument-dialog-actions">
                    <button type="button" className="button monument-dialog-delete-yes" disabled={deleting} onClick={deleteMonument}>Yes, Delete It</button>
                    <button type="button" className="monument-dialog-secondary" disabled={deleting} onClick={() => setMode("view")}>Keep It</button>
                </div>
            </Dialog>
        );
    }

    if (mode == "deleted") {
        return (
            <Dialog eyebrow="DELETED" title={monument.name} closeDialog={props.closeDialog}>
                {banner}
                <div className="monument-dialog-actions">
                    <button type="button" className="button" onClick={props.closeDialog}>Back to the List</button>
                </div>
            </Dialog>
        );
    }

    return (
        <Dialog eyebrow={monument.category} title={monument.name} closeDialog={props.closeDialog}>
            {banner}

            <img className="monument-dialog-image" src={API_URL + "/images/" + monument.img_name} alt={monument.img_alt} />

            {monument.badges && monument.badges.length > 0 && (
                <div className="monument-dialog-badges">
                    {monument.badges.map((badge) => (
                        <Badge key={badge} text={badge} />
                    ))}
                </div>
            )}

            <p className="monument-dialog-description">{monument.description}</p>

            <div className="monument-dialog-details">
                {details.map((detail) => (
                    <FeatureDetail key={detail.label} label={detail.label} value={detail.value} />
                ))}
            </div>

            {monument.callouts && monument.callouts.map((callout) => (
                <Callout key={callout} text={callout} />
            ))}

            {monument.link && (
                <p className="monument-dialog-link">
                    <Button text={monument.link.text} href={monument.link.url} />
                </p>
            )}

            <div className="monument-dialog-actions">
                <button type="button" className="button" onClick={startEdit}>Edit</button>
                <button type="button" className="monument-dialog-secondary monument-dialog-delete" onClick={startDelete}>Delete</button>
            </div>
        </Dialog>
    );
};

export default MonumentDialog;
