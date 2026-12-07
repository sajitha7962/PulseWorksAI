import { useNavigate } from 'react-router-dom';
import CreateTaskModal from '../components/CreateTaskModal';

const CreateTaskPage = () => {
    const navigate = useNavigate();

    return (
        <CreateTaskModal
            inline
            onClose={() => navigate('/tasks')}
            onCreated={(task) => navigate(`/tasks/${task._id}`)}
        />
    );
};

export default CreateTaskPage;
